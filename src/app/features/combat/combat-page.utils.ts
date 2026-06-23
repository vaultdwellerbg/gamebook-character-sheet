import {
  type AbilityDefinition,
  type AbilityType,
  type CoreAttributeKey
} from '../../core/models/hero.models';
import { type CombatOpponentInput } from '../../core/models/combat.models';
import {
  COMBAT_ABILITY_TYPES,
  type AbilityRuleTextSegment,
  type CombatAbilityType,
  type CombatSetupForm
} from './combat-page.models';

interface LinkedAbilityMatch {
  start: number;
  end: number;
  linkedAbility: AbilityDefinition;
}

export function parseCombatSetupForm(form: CombatSetupForm): CombatOpponentInput {
  return {
    name: form.name,
    health: Number(form.health),
    speed: Number(form.speed),
    brawn: Number(form.brawn),
    magic: Number(form.magic),
    armour: Number(form.armour),
    customRules: form.customRules
  };
}

export function parseDieValue(value: string): number | null {
  const die = Number(value);

  return Number.isInteger(die) && die >= 1 && die <= 6 ? die : null;
}

export function rollD6(): string {
  return String(Math.floor(Math.random() * 6) + 1);
}

export function isCombatAbilityType(type: AbilityType): type is CombatAbilityType {
  return COMBAT_ABILITY_TYPES.some((combatType) => combatType === type);
}

export function abilityTypeLabel(type: AbilityType): string {
  const labels: Record<AbilityType, string> = {
    sp: 'Speed',
    co: 'Combat',
    mo: 'Modifier',
    pa: 'Passive',
    set: 'Set',
    unknown: 'Unknown'
  };

  return labels[type];
}

export function modifierInputLabel(side: 'Hero' | 'Opponent', attribute: CoreAttributeKey): string {
  return `${side} temporary ${attribute} modifier`;
}

export function createAbilityRuleTextSegments(
  ability: AbilityDefinition,
  abilities: readonly AbilityDefinition[]
): AbilityRuleTextSegment[] {
  const linkedAbilities = resolveLinkedAbilities(ability, abilities);

  if (!linkedAbilities.length) {
    return [createTextSegment(ability.rulesText, 0)];
  }

  const matches = linkedAbilities
    .flatMap((linkedAbility) => findLinkedAbilityMatches(ability, linkedAbility))
    .sort((firstMatch, secondMatch) => firstMatch.start - secondMatch.start);

  if (!matches.length) {
    return [createTextSegment(ability.rulesText, 0)];
  }

  const segments: AbilityRuleTextSegment[] = [];
  let cursor = 0;

  matches.forEach((match) => {
    if (match.start < cursor) {
      return;
    }

    if (match.start > cursor) {
      segments.push(
        createTextSegment(ability.rulesText.slice(cursor, match.start), segments.length)
      );
    }

    segments.push({
      id: `${ability.id}-linked-${match.linkedAbility.id}-${segments.length}`,
      kind: 'link',
      text: ability.rulesText.slice(match.start, match.end),
      tooltipId: `${ability.id}-${match.linkedAbility.id}-${match.start}-tooltip`,
      tooltipText: match.linkedAbility.rulesText
    });
    cursor = match.end;
  });

  if (cursor < ability.rulesText.length) {
    segments.push(createTextSegment(ability.rulesText.slice(cursor), segments.length));
  }

  return segments.length ? segments : [createTextSegment(ability.rulesText, 0)];
}

function createTextSegment(text: string, index: number): AbilityRuleTextSegment {
  return {
    id: `text-${index}`,
    kind: 'text',
    text
  };
}

function resolveLinkedAbilities(
  ability: AbilityDefinition,
  abilities: readonly AbilityDefinition[]
): AbilityDefinition[] {
  const abilityByName = new Map(
    abilities.map((candidate) => [candidate.name.toLowerCase(), candidate])
  );

  return (ability.linkedAbilityNames ?? [])
    .map((linkedName) => abilityByName.get(linkedName.toLowerCase()))
    .filter((linkedAbility): linkedAbility is AbilityDefinition => Boolean(linkedAbility));
}

function findLinkedAbilityMatches(
  ability: AbilityDefinition,
  linkedAbility: AbilityDefinition
): LinkedAbilityMatch[] {
  const matches: LinkedAbilityMatch[] = [];
  const ruleText = ability.rulesText.toLowerCase();
  const linkedName = linkedAbility.name.toLowerCase();
  let cursor = 0;

  while (cursor < ruleText.length) {
    const start = ruleText.indexOf(linkedName, cursor);

    if (start === -1) {
      break;
    }

    matches.push({
      start,
      end: start + linkedName.length,
      linkedAbility
    });
    cursor = start + linkedName.length;
  }

  return matches;
}
