import { CoreAttributeKey, StatValue } from './hero.models';

export const COMBAT_ATTRIBUTE_KEYS = [
  'speed',
  'brawn',
  'magic',
  'armour'
] as const satisfies readonly CoreAttributeKey[];

export type CombatantSide = 'hero' | 'opponent';
export type CombatStatus = 'idle' | 'active' | 'hero-victory' | 'opponent-victory';
export type CombatRoundOutcome = 'hero-wins' | 'opponent-wins' | 'stand-off';

export type CombatAttributeBlock = Record<CoreAttributeKey, number>;

export interface CombatOpponentInput {
  name: string;
  health: number;
  speed: number;
  brawn: number;
  magic: number;
  armour: number;
  customRules: string;
}

export interface CombatOpponent {
  name: string;
  health: StatValue;
  attributes: CombatAttributeBlock;
}

export interface CombatRoundResult {
  round: number;
  outcome: CombatRoundOutcome;
  heroSpeedDice: readonly [number, number];
  opponentSpeedDice: readonly [number, number];
  heroAttackSpeed: number;
  opponentAttackSpeed: number;
  damageDie?: number;
  damageScore?: number;
  damageAfterArmour?: number;
  damageTarget?: CombatantSide;
  summary: string;
}

export interface CombatLogEntry {
  id: string;
  round: number;
  message: string;
  createdAt: string;
}

export interface CombatState {
  status: CombatStatus;
  round: number;
  opponent: CombatOpponent | null;
  heroModifiers: CombatAttributeBlock;
  opponentModifiers: CombatAttributeBlock;
  markedAbilityInstanceIds: string[];
  usedBackpackItemId: string | null;
  customRules: string;
  lastRound: CombatRoundResult | null;
  log: CombatLogEntry[];
}

export interface CombatRollInput {
  heroSpeedDice: readonly [number, number];
  opponentSpeedDice: readonly [number, number];
  damageDie?: number;
}
