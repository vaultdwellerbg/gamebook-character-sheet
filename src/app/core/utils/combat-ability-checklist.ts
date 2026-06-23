import { type AbilityType, type ActiveAbilityOrigin } from '../models/hero.models';

export const COMBAT_CHECKLIST_ABILITY_TYPES = [
  'sp',
  'co',
  'mo'
] as const satisfies readonly AbilityType[];

export type CombatChecklistAbilityType = (typeof COMBAT_CHECKLIST_ABILITY_TYPES)[number];

export const MULTI_INSTANCE_CHECKLIST_ABILITY_IDS = [
  'channel',
  'charm',
  'greater-heal',
  'heal',
  'regrowth'
] as const;

export function isCombatChecklistAbilityType(
  type: AbilityType
): type is CombatChecklistAbilityType {
  return COMBAT_CHECKLIST_ABILITY_TYPES.some((abilityType) => abilityType === type);
}

export function isMultiInstanceChecklistAbility(abilityId: string): boolean {
  return MULTI_INSTANCE_CHECKLIST_ABILITY_IDS.some((id) => id === abilityId);
}

export function createOriginCombatAbilityInstanceId(
  abilityId: string,
  origin: ActiveAbilityOrigin
): string {
  return `${abilityId}:${origin.kind}:${origin.sourceId}`;
}

export function createSharedCombatAbilityInstanceId(abilityId: string): string {
  return `${abilityId}:shared`;
}
