import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  COMBAT_ATTRIBUTE_KEYS,
  CombatantSide,
  CombatRollInput
} from '../../core/models/combat.models';
import {
  type AbilityDefinition,
  type ActiveAbilityEntry,
  type ActiveAbilityOrigin,
  type BackpackItem,
  type CoreAttributeKey
} from '../../core/models/hero.models';
import { CombatTrackerService } from '../../core/services/combat-tracker.service';
import { HeroStoreService } from '../../core/services/hero-store.service';
import {
  createOriginCombatAbilityInstanceId,
  createSharedCombatAbilityInstanceId,
  isCombatChecklistAbilityType,
  isMultiInstanceChecklistAbility
} from '../../core/utils/combat-ability-checklist';
import { getControlValue } from '../../core/utils/dom-event-value';
import {
  type AbilityRuleTextSegment,
  type CombatAbilityChecklistEntry,
  type CombatDiceField,
  type CombatSetupField,
  DEFAULT_COMBAT_DICE_FORM,
  DEFAULT_COMBAT_SETUP_FORM
} from './combat-page.models';
import {
  abilityTypeLabel,
  createAbilityRuleTextSegments,
  isCombatAbilityType,
  modifierInputLabel,
  parseCombatSetupForm,
  parseDieValue,
  rollD6
} from './combat-page.utils';

interface AttackSpeedPreview {
  firstDie: number;
  secondDie: number;
  speed: number;
  total: number;
}

interface DamagePreview {
  attackerLabel: string;
  damageDie: number;
  attackPower: number;
  defenderArmour: number;
  damageScore: number;
  damageAfterArmour: number;
}

interface AbilityReminderView {
  entry: ActiveAbilityEntry;
  ruleSegments: AbilityRuleTextSegment[];
}

type RoundWinner = CombatantSide | 'stand-off';

@Component({
  selector: 'app-combat-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './combat-page.component.html',
  styleUrl: './combat-page.component.css'
})
export class CombatPageComponent {
  protected readonly combat = inject(CombatTrackerService);
  protected readonly store = inject(HeroStoreService);
  protected readonly attributeKeys = COMBAT_ATTRIBUTE_KEYS;
  protected readonly setupForm = signal({ ...DEFAULT_COMBAT_SETUP_FORM });
  protected readonly diceForm = signal({ ...DEFAULT_COMBAT_DICE_FORM });
  protected readonly isCombatActive = computed(() => this.combat.state().status === 'active');
  protected readonly activeCombatAbilities = computed(() =>
    this.store.activeAbilityEntries().filter((entry) => isCombatAbilityType(entry.ability.type))
  );
  protected readonly speedAbilityEntries = computed(() =>
    this.abilityChecklistEntries().filter((entry) => entry.ability.type === 'sp')
  );
  protected readonly combatAbilityEntries = computed(() =>
    this.abilityChecklistEntries().filter((entry) => entry.ability.type === 'co')
  );
  protected readonly modifierAbilityEntries = computed(() =>
    this.abilityChecklistEntries().filter((entry) => entry.ability.type === 'mo')
  );
  protected readonly passiveAbilityEntries = computed(() =>
    this.activeCombatAbilities().filter((entry) => entry.ability.type === 'pa')
  );
  protected readonly abilityChecklistEntries = computed<CombatAbilityChecklistEntry[]>(() =>
    this.activeCombatAbilities().flatMap((entry) =>
      !isCombatChecklistAbilityType(entry.ability.type)
        ? []
        : isMultiInstanceChecklistAbility(entry.ability.id)
          ? entry.origins.map((origin) => ({
              instanceId: createOriginCombatAbilityInstanceId(entry.ability.id, origin),
              ability: entry.ability,
              origins: [origin]
            }))
          : [
              {
                instanceId: createSharedCombatAbilityInstanceId(entry.ability.id),
                ability: entry.ability,
                origins: entry.origins
              }
            ]
    )
  );
  protected readonly abilityReminderEntries = computed<AbilityReminderView[]>(() =>
    this.activeCombatAbilities().map((entry) => ({
      entry,
      ruleSegments: createAbilityRuleTextSegments(entry.ability, this.store.abilities())
    }))
  );
  protected readonly backpackActionItems = computed(() =>
    this.store
      .hero()
      .backpack.filter(
        (item) =>
          item.kind === 'consumable' &&
          typeof item.charges === 'number' &&
          Number.isInteger(item.charges) &&
          item.charges > 0
      )
  );
  protected readonly heroAttackPreview = computed(() => this.createAttackPreview('hero'));
  protected readonly opponentAttackPreview = computed(() => this.createAttackPreview('opponent'));
  protected readonly roundWinner = computed<RoundWinner | null>(() => {
    const heroPreview = this.heroAttackPreview();
    const opponentPreview = this.opponentAttackPreview();

    if (!heroPreview || !opponentPreview) {
      return null;
    }

    if (heroPreview.total === opponentPreview.total) {
      return 'stand-off';
    }

    return heroPreview.total > opponentPreview.total ? 'hero' : 'opponent';
  });
  protected readonly damagePreview = computed<DamagePreview | null>(() => {
    const winner = this.roundWinner();
    const damageDie = parseDieValue(this.diceForm().damageDie);

    if (!winner || winner === 'stand-off' || damageDie === null) {
      return null;
    }

    const attackerAttributes =
      winner === 'hero'
        ? this.combat.heroEffectiveAttributes()
        : this.combat.opponentEffectiveAttributes();
    const defenderAttributes =
      winner === 'hero'
        ? this.combat.opponentEffectiveAttributes()
        : this.combat.heroEffectiveAttributes();
    const attackPower = Math.max(attackerAttributes.brawn, attackerAttributes.magic);
    const damageScore = damageDie + attackPower;

    return {
      attackerLabel: winner === 'hero' ? 'Hero' : 'Opponent',
      damageDie,
      attackPower,
      defenderArmour: defenderAttributes.armour,
      damageScore,
      damageAfterArmour: Math.max(0, damageScore - defenderAttributes.armour)
    };
  });
  protected readonly canResolveManualRound = computed(() => {
    const winner = this.roundWinner();

    return (
      this.combat.canRollRound() &&
      winner !== null &&
      (winner === 'stand-off' || parseDieValue(this.diceForm().damageDie) !== null)
    );
  });

  protected updateSetupField(field: CombatSetupField, event: Event): void {
    const value = getControlValue(event);

    this.setupForm.update((form) => ({
      ...form,
      [field]: value
    }));
  }

  protected startCombat(): void {
    if (this.combat.startCombat(parseCombatSetupForm(this.setupForm()))) {
      this.resetDiceForm();
    }
  }

  protected endCombat(): void {
    this.combat.endCombat();
    this.resetDiceForm();
  }

  protected updateCustomRules(event: Event): void {
    this.combat.updateCustomRules(getControlValue(event));
  }

  protected setHeroHealth(event: Event): void {
    this.combat.setHeroHealth(this.readHealthInput(event));
  }

  protected setOpponentHealth(event: Event): void {
    this.combat.setOpponentHealth(this.readHealthInput(event));
  }

  protected setTemporaryModifier(
    side: CombatantSide,
    attribute: CoreAttributeKey,
    event: Event
  ): void {
    this.combat.setTemporaryModifier(side, attribute, Number(getControlValue(event)));
  }

  protected rerollDiceField(field: CombatDiceField): void {
    this.setDiceField(field, rollD6());
  }

  protected dieDisplayValue(value: string): string {
    return parseDieValue(value)?.toString() ?? '–';
  }

  protected dieButtonLabel(name: string, value: string): string {
    const die = parseDieValue(value);

    return die === null ? `Roll ${name} square` : `Reroll ${name} square, current value ${die}`;
  }

  protected rollHeroSpeedDice(): void {
    this.diceForm.update((form) => ({
      ...form,
      heroSpeedDie1: rollD6(),
      heroSpeedDie2: rollD6()
    }));
  }

  protected rollOpponentSpeedDice(): void {
    this.diceForm.update((form) => ({
      ...form,
      opponentSpeedDie1: rollD6(),
      opponentSpeedDie2: rollD6()
    }));
  }

  protected rollDamageDie(): void {
    this.setDiceField('damageDie', rollD6());
  }

  protected rollFreeDie(): void {
    this.setDiceField('freeDie', rollD6());
  }

  protected resolveManualRound(): void {
    const heroSpeedDice = this.parseSpeedDice('hero');
    const opponentSpeedDice = this.parseSpeedDice('opponent');

    if (!heroSpeedDice || !opponentSpeedDice || !this.canResolveManualRound()) {
      return;
    }

    const damageDie = parseDieValue(this.diceForm().damageDie);
    const rollInput: CombatRollInput = {
      heroSpeedDice,
      opponentSpeedDice
    };

    if (damageDie !== null) {
      rollInput.damageDie = damageDie;
    }

    if (this.combat.rollRound(rollInput)) {
      this.clearRoundDice();
    }
  }

  protected setAbilityMarked(instanceId: string, event: Event): void {
    const target = event.target;

    if (target instanceof HTMLInputElement) {
      this.combat.setAbilityMarked(instanceId, target.checked);
    }
  }

  protected isAbilityMarked(instanceId: string): boolean {
    return this.combat.state().markedAbilityInstanceIds.includes(instanceId);
  }

  protected markBackpackItemUsed(itemId: string): void {
    this.combat.markBackpackItemUsed(itemId);
  }

  protected modifierValue(side: CombatantSide, attribute: CoreAttributeKey): number {
    const state = this.combat.state();
    return side === 'hero' ? state.heroModifiers[attribute] : state.opponentModifiers[attribute];
  }

  protected effectiveValue(side: CombatantSide, attribute: CoreAttributeKey): number {
    return side === 'hero'
      ? this.combat.heroEffectiveAttributes()[attribute]
      : this.combat.opponentEffectiveAttributes()[attribute];
  }

  protected modifierLabel(side: CombatantSide, attribute: CoreAttributeKey): string {
    return modifierInputLabel(side === 'hero' ? 'Hero' : 'Opponent', attribute);
  }

  protected abilityTypeLabel(ability: AbilityDefinition): string {
    return abilityTypeLabel(ability.type);
  }

  protected describeOrigins(entry: ActiveAbilityEntry): string {
    return this.describeAbilityOrigins(entry.origins);
  }

  protected describeAbilityOrigins(origins: readonly ActiveAbilityOrigin[]): string {
    return origins.map((origin) => origin.sourceName).join(', ');
  }

  protected describeBackpackItem(item: BackpackItem): string {
    const charges = item.kind === 'consumable' ? ` · ${item.charges ?? 0} uses` : '';
    return `${item.kind}${charges}`;
  }

  private setDiceField(field: CombatDiceField, value: string): void {
    this.diceForm.update((form) => ({
      ...form,
      [field]: value
    }));
  }

  private parseSpeedDice(side: CombatantSide): readonly [number, number] | null {
    const form = this.diceForm();
    const firstDie = parseDieValue(side === 'hero' ? form.heroSpeedDie1 : form.opponentSpeedDie1);
    const secondDie = parseDieValue(side === 'hero' ? form.heroSpeedDie2 : form.opponentSpeedDie2);

    return firstDie !== null && secondDie !== null ? [firstDie, secondDie] : null;
  }

  private createAttackPreview(side: CombatantSide): AttackSpeedPreview | null {
    const dice = this.parseSpeedDice(side);

    if (!dice) {
      return null;
    }

    const speed =
      side === 'hero'
        ? this.combat.heroEffectiveAttributes().speed
        : this.combat.opponentEffectiveAttributes().speed;

    return {
      firstDie: dice[0],
      secondDie: dice[1],
      speed,
      total: dice[0] + dice[1] + speed
    };
  }

  private clearRoundDice(): void {
    this.diceForm.update((form) => ({
      ...form,
      heroSpeedDie1: '',
      heroSpeedDie2: '',
      opponentSpeedDie1: '',
      opponentSpeedDie2: '',
      damageDie: ''
    }));
  }

  private resetDiceForm(): void {
    this.diceForm.set({ ...DEFAULT_COMBAT_DICE_FORM });
  }

  private readHealthInput(event: Event): number {
    const value = getControlValue(event).trim();
    return value ? Number(value) : Number.NaN;
  }
}
