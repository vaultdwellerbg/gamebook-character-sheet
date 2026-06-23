import {
  type AbilityDefinition,
  type AbilityType,
  type ActiveAbilityOrigin
} from '../../core/models/hero.models';

export interface CombatSetupForm {
  name: string;
  health: string;
  speed: string;
  brawn: string;
  magic: string;
  armour: string;
  customRules: string;
}

export type CombatSetupField = keyof CombatSetupForm;

export interface CombatDiceForm {
  heroSpeedDie1: string;
  heroSpeedDie2: string;
  opponentSpeedDie1: string;
  opponentSpeedDie2: string;
  damageDie: string;
  freeDie: string;
}

export type CombatDiceField = keyof CombatDiceForm;

export interface CombatAbilityChecklistEntry {
  instanceId: string;
  ability: AbilityDefinition;
  origins: readonly ActiveAbilityOrigin[];
}

export type AbilityRuleTextSegment =
  | {
      id: string;
      kind: 'text';
      text: string;
    }
  | {
      id: string;
      kind: 'link';
      text: string;
      tooltipId: string;
      tooltipText: string;
    };

export const DEFAULT_COMBAT_SETUP_FORM: CombatSetupForm = {
  name: 'Opponent',
  health: '10',
  speed: '0',
  brawn: '0',
  magic: '0',
  armour: '0',
  customRules: ''
};

export const DEFAULT_COMBAT_DICE_FORM: CombatDiceForm = {
  heroSpeedDie1: '',
  heroSpeedDie2: '',
  opponentSpeedDie1: '',
  opponentSpeedDie2: '',
  damageDie: '',
  freeDie: ''
};

export const COMBAT_ABILITY_TYPES = [
  'sp',
  'co',
  'mo',
  'pa'
] as const satisfies readonly AbilityType[];

export type CombatAbilityType = (typeof COMBAT_ABILITY_TYPES)[number];
