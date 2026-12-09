import { computed, effect, inject, Injectable, signal } from '@angular/core';
import {
  COMBAT_ATTRIBUTE_KEYS,
  CombatAttributeBlock,
  CombatantSide,
  CombatLogEntry,
  CombatOpponent,
  CombatOpponentInput,
  CombatRollInput,
  CombatRoundResult,
  CombatState
} from '../models/combat.models';
import { CoreAttributeKey } from '../models/hero.models';
import {
  createOriginCombatAbilityInstanceId,
  createSharedCombatAbilityInstanceId,
  isCombatChecklistAbilityType,
  isMultiInstanceChecklistAbility
} from '../utils/combat-ability-checklist';
import { HeroStoreService } from './hero-store.service';

const EMPTY_MODIFIERS: CombatAttributeBlock = {
  speed: 0,
  brawn: 0,
  magic: 0,
  armour: 0
};

interface CombatRoundSnapshot {
  state: CombatState;
  heroHealth: number;
}

@Injectable({ providedIn: 'root' })
export class CombatTrackerService {
  private readonly heroStore = inject(HeroStoreService);
  private readonly combatState = signal<CombatState>(createInitialCombatState());
  private readonly roundSnapshots = signal<CombatRoundSnapshot[]>([]);

  readonly state = this.combatState.asReadonly();
  readonly canUndoRound = computed(() => this.roundSnapshots().length > 0);
  readonly heroEffectiveAttributes = computed(() =>
    applyModifiers(this.heroBaseAttributes(), this.state().heroModifiers)
  );
  readonly opponentEffectiveAttributes = computed(() => {
    const opponent = this.state().opponent;

    return opponent
      ? applyModifiers(opponent.attributes, this.state().opponentModifiers)
      : createEmptyModifiers();
  });
  readonly canRollRound = computed(() => {
    const state = this.state();

    return (
      state.status === 'active' &&
      Boolean(state.opponent) &&
      this.heroStore.hero().attributes.health.current > 0 &&
      (state.opponent?.health.current ?? 0) > 0
    );
  });

  constructor() {
    effect(() => {
      if (
        this.combatState().status === 'active' &&
        this.heroStore.hero().attributes.health.current <= 0
      ) {
        this.combatState.update((state) => ({ ...state, status: 'opponent-victory' }));
      }
    });
  }

  startCombat(input: CombatOpponentInput): boolean {
    const opponent = normalizeOpponentInput(input);

    if (
      this.state().status !== 'idle' ||
      this.heroStore.hero().attributes.health.current <= 0 ||
      !opponent
    ) {
      return false;
    }

    this.combatState.set({
      ...createInitialCombatState(),
      status: 'active',
      opponent,
      customRules: input.customRules
    });
    return true;
  }

  endCombat(): void {
    if (this.state().status === 'idle') {
      return;
    }

    this.restoreHeroHealthToMaximum();
    this.combatState.set(createInitialCombatState());
    this.roundSnapshots.set([]);
  }

  updateCustomRules(value: string): boolean {
    if (!this.isCombatActive() || value === this.state().customRules) {
      return false;
    }

    this.combatState.update((state) => ({ ...state, customRules: value }));
    return true;
  }

  setTemporaryModifier(side: CombatantSide, attribute: CoreAttributeKey, value: number): boolean {
    if (!this.isCombatActive() || !Number.isFinite(value)) {
      return false;
    }

    const nextValue = Math.trunc(value);

    this.combatState.update((state) => ({
      ...state,
      [modifierKey(side)]: {
        ...state[modifierKey(side)],
        [attribute]: nextValue
      }
    }));
    return true;
  }

  adjustTemporaryModifier(
    side: CombatantSide,
    attribute: CoreAttributeKey,
    amount: number
  ): boolean {
    const modifiers = this.state()[modifierKey(side)];
    return this.setTemporaryModifier(side, attribute, modifiers[attribute] + amount);
  }

  adjustHeroHealth(amount: number): boolean {
    if (!amount) {
      return false;
    }

    const before = this.heroStore.hero().attributes.health.current;
    return this.setHeroHealth(before + amount);
  }

  setHeroHealth(value: number): boolean {
    if (!this.isCombatActive() || !Number.isFinite(value)) {
      return false;
    }

    const health = this.heroStore.hero().attributes.health;
    const before = health.current;
    const nextHealth = clampHealth(value, health.max);

    if (nextHealth === before) {
      return false;
    }

    this.heroStore.adjustCombatHealth(nextHealth - before);
    this.addLog(`Hero health adjusted from ${before} to ${nextHealth}.`);
    this.finishIfDefeated();
    return true;
  }

  adjustOpponentHealth(amount: number): boolean {
    const opponent = this.state().opponent;

    if (!opponent || !amount) {
      return false;
    }

    return this.setOpponentHealth(opponent.health.current + amount);
  }

  setOpponentHealth(value: number): boolean {
    const opponent = this.state().opponent;

    if (!this.isCombatActive() || !opponent || !Number.isFinite(value)) {
      return false;
    }

    const nextHealth = clampHealth(value, opponent.health.max);

    if (nextHealth === opponent.health.current) {
      return false;
    }

    this.combatState.update((state) => ({
      ...state,
      opponent: state.opponent
        ? {
            ...state.opponent,
            health: {
              ...state.opponent.health,
              current: nextHealth
            }
          }
        : state.opponent
    }));
    this.addLog(
      `${opponent.name} health adjusted from ${opponent.health.current} to ${nextHealth}.`
    );
    this.finishIfDefeated();
    return true;
  }

  setAbilityMarked(instanceId: string, marked: boolean): boolean {
    const state = this.state();
    const isMarked = state.markedAbilityInstanceIds.includes(instanceId);

    if (
      state.status !== 'active' ||
      isMarked === marked ||
      !this.isActiveChecklistAbilityInstance(instanceId)
    ) {
      return false;
    }

    this.combatState.update((current) => ({
      ...current,
      markedAbilityInstanceIds: marked
        ? [...current.markedAbilityInstanceIds, instanceId]
        : current.markedAbilityInstanceIds.filter((id) => id !== instanceId)
    }));
    return true;
  }

  markBackpackItemUsed(itemId: string): boolean {
    const state = this.state();

    if (state.status !== 'active' || state.usedBackpackItemId) {
      return false;
    }

    if (!this.heroStore.consumeBackpackItem(itemId)) {
      return false;
    }

    this.combatState.update((current) => ({ ...current, usedBackpackItemId: itemId }));
    return true;
  }

  rollRound(input?: CombatRollInput): CombatRoundResult | null {
    const state = this.state();
    const opponent = state.opponent;

    if (!opponent || !this.canRollRound()) {
      return null;
    }

    const snapshot: CombatRoundSnapshot = {
      state,
      heroHealth: this.heroStore.hero().attributes.health.current
    };
    const heroSpeedDice = normalizeDicePair(input?.heroSpeedDice);
    const opponentSpeedDice = normalizeDicePair(input?.opponentSpeedDice);

    if (!heroSpeedDice || !opponentSpeedDice) {
      return null;
    }

    const heroAttributes = this.heroEffectiveAttributes();
    const opponentAttributes = this.opponentEffectiveAttributes();
    const heroAttackSpeed = sumDice(heroSpeedDice) + heroAttributes.speed;
    const opponentAttackSpeed = sumDice(opponentSpeedDice) + opponentAttributes.speed;

    if (heroAttackSpeed === opponentAttackSpeed) {
      return this.commitRoundResult(
        {
          round: state.round,
          outcome: 'stand-off',
          heroSpeedDice,
          opponentSpeedDice,
          heroAttackSpeed,
          opponentAttackSpeed,
          summary: `Round ${state.round}: stand-off. No damage was dealt.`
        },
        snapshot
      );
    }

    const heroWins = heroAttackSpeed > opponentAttackSpeed;
    const damageDie = normalizeDie(input?.damageDie);

    if (!damageDie) {
      return null;
    }

    const attackerAttributes = heroWins ? heroAttributes : opponentAttributes;
    const defenderArmour = heroWins ? opponentAttributes.armour : heroAttributes.armour;
    const damageScore = damageDie + Math.max(attackerAttributes.brawn, attackerAttributes.magic);
    const damageAfterArmour = Math.max(0, damageScore - defenderArmour);
    const damageTarget: CombatantSide = heroWins ? 'opponent' : 'hero';

    if (damageAfterArmour > 0) {
      if (heroWins) {
        this.applyOpponentDamage(damageAfterArmour);
      } else {
        this.heroStore.adjustCombatHealth(-damageAfterArmour);
      }
    }

    const targetName = heroWins ? opponent.name : 'Hero';
    const summary = `Round ${state.round}: ${
      heroWins ? 'hero' : opponent.name
    } wins and deals ${damageAfterArmour} damage to ${targetName}.`;

    return this.commitRoundResult(
      {
        round: state.round,
        outcome: heroWins ? 'hero-wins' : 'opponent-wins',
        heroSpeedDice,
        opponentSpeedDice,
        heroAttackSpeed,
        opponentAttackSpeed,
        damageDie,
        damageScore,
        damageAfterArmour,
        damageTarget,
        summary
      },
      snapshot
    );
  }

  undoLastRound(): boolean {
    const snapshot = this.roundSnapshots().at(-1);

    if (!snapshot) {
      return false;
    }

    this.roundSnapshots.update((snapshots) => snapshots.slice(0, -1));

    // Restore hero health before reopening the combat so the defeat effect never sees an
    // active combat with a defeated hero.
    const healthChange = snapshot.heroHealth - this.heroStore.hero().attributes.health.current;

    if (healthChange !== 0) {
      this.heroStore.adjustCombatHealth(healthChange);
    }

    this.combatState.update((state) => ({
      ...state,
      status: snapshot.state.status,
      round: snapshot.state.round,
      opponent: snapshot.state.opponent,
      lastRound: snapshot.state.lastRound,
      log: snapshot.state.log
    }));
    return true;
  }

  private heroBaseAttributes(): CombatAttributeBlock {
    const totalAttributes = this.heroStore.totalAttributes();

    return {
      speed: totalAttributes.speed,
      brawn: totalAttributes.brawn,
      magic: totalAttributes.magic,
      armour: totalAttributes.armour
    };
  }

  private isCombatActive(): boolean {
    return this.state().status === 'active';
  }

  private applyOpponentDamage(amount: number): void {
    this.combatState.update((state) => ({
      ...state,
      opponent: state.opponent
        ? {
            ...state.opponent,
            health: {
              ...state.opponent.health,
              current: clampHealth(
                state.opponent.health.current - amount,
                state.opponent.health.max
              )
            }
          }
        : state.opponent
    }));
  }

  private commitRoundResult(
    result: CombatRoundResult,
    snapshot: CombatRoundSnapshot
  ): CombatRoundResult {
    const status = this.resolveStatus();

    this.roundSnapshots.update((snapshots) => [...snapshots, snapshot]);
    this.combatState.update((state) => ({
      ...state,
      status,
      round: status === 'active' ? state.round + 1 : state.round,
      usedBackpackItemId: null,
      lastRound: result,
      log: [createLogEntry(result.round, result.summary), ...state.log]
    }));
    return result;
  }

  private resolveStatus(): CombatState['status'] {
    const opponentHealth = this.state().opponent?.health.current ?? 0;
    const heroHealth = this.heroStore.hero().attributes.health.current;

    if (opponentHealth <= 0) {
      return 'hero-victory';
    }

    if (heroHealth <= 0) {
      return 'opponent-victory';
    }

    return 'active';
  }

  private finishIfDefeated(): void {
    const status = this.resolveStatus();

    if (status === 'active') {
      return;
    }

    this.combatState.update((state) => ({ ...state, status }));
  }

  private restoreHeroHealthToMaximum(): void {
    const health = this.heroStore.hero().attributes.health;
    const missingHealth = health.max - health.current;

    if (missingHealth > 0) {
      this.heroStore.adjustCombatHealth(missingHealth);
    }
  }

  private isActiveChecklistAbilityInstance(instanceId: string): boolean {
    return this.heroStore.activeAbilityEntries().some((entry) => {
      if (!isCombatChecklistAbilityType(entry.ability.type)) {
        return false;
      }

      if (!isMultiInstanceChecklistAbility(entry.ability.id)) {
        return createSharedCombatAbilityInstanceId(entry.ability.id) === instanceId;
      }

      return entry.origins.some(
        (origin) => createOriginCombatAbilityInstanceId(entry.ability.id, origin) === instanceId
      );
    });
  }

  private addLog(message: string): void {
    this.combatState.update((state) => ({
      ...state,
      log: [createLogEntry(state.round, message), ...state.log]
    }));
  }
}

function createInitialCombatState(): CombatState {
  return {
    status: 'idle',
    round: 1,
    opponent: null,
    heroModifiers: createEmptyModifiers(),
    opponentModifiers: createEmptyModifiers(),
    markedAbilityInstanceIds: [],
    usedBackpackItemId: null,
    customRules: '',
    lastRound: null,
    log: []
  };
}

function normalizeOpponentInput(input: CombatOpponentInput): CombatOpponent | null {
  const health = normalizeCombatNumber(input.health);
  const name = input.name.trim() || 'Opponent';

  if (health <= 0) {
    return null;
  }

  return {
    name,
    health: {
      current: health,
      max: health
    },
    attributes: {
      speed: normalizeCombatNumber(input.speed),
      brawn: normalizeCombatNumber(input.brawn),
      magic: normalizeCombatNumber(input.magic),
      armour: normalizeCombatNumber(input.armour)
    }
  };
}

function normalizeCombatNumber(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;
}

function applyModifiers(
  attributes: CombatAttributeBlock,
  modifiers: CombatAttributeBlock
): CombatAttributeBlock {
  return COMBAT_ATTRIBUTE_KEYS.reduce<CombatAttributeBlock>(
    (nextAttributes, key) => ({
      ...nextAttributes,
      [key]: Math.max(0, attributes[key] + modifiers[key])
    }),
    createEmptyModifiers()
  );
}

function createEmptyModifiers(): CombatAttributeBlock {
  return { ...EMPTY_MODIFIERS };
}

function modifierKey(side: CombatantSide): 'heroModifiers' | 'opponentModifiers' {
  return side === 'hero' ? 'heroModifiers' : 'opponentModifiers';
}

function normalizeDicePair(
  dice: readonly [number, number] | undefined
): readonly [number, number] | null {
  if (!dice) {
    return null;
  }

  const firstDie = normalizeDie(dice[0]);
  const secondDie = normalizeDie(dice[1]);

  return firstDie && secondDie ? [firstDie, secondDie] : null;
}

function normalizeDie(value: number | undefined): number | null {
  if (value === undefined || !Number.isInteger(value) || value < 1 || value > 6) {
    return null;
  }

  return value;
}

function sumDice(dice: readonly [number, number]): number {
  return dice[0] + dice[1];
}

function clampHealth(value: number, max: number): number {
  return Math.max(0, Math.min(max, Math.trunc(value)));
}

function createLogEntry(round: number, message: string): CombatLogEntry {
  return {
    id: `combat-log-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    round,
    message,
    createdAt: new Date().toISOString()
  };
}
