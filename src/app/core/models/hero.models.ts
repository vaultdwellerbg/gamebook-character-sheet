import { type EquipmentSlotKey } from './equipment-slots';

export type HeroPath = 'traveller' | 'warrior' | 'rogue' | 'mage';
export type AbilityType = 'mo' | 'co' | 'pa' | 'sp' | 'set' | 'unknown';
export type CoreAttributeKey = 'speed' | 'brawn' | 'magic' | 'armour';

export interface StatValue {
  current: number;
  max: number;
}

export interface AttributeBlock {
  speed: number;
  brawn: number;
  magic: number;
  armour: number;
  health: StatValue;
}

export interface ItemBonus {
  id: string;
  kind: 'rune' | 'glyph' | 'dye' | 'special';
  name: string;
  attributeBonuses?: Partial<Record<CoreAttributeKey, number>>;
  grantedAbilityIds?: string[];
}

export interface EquippedItem {
  id: string;
  name: string;
  slot: string;
  bonuses?: Partial<Record<CoreAttributeKey, number>>;
  grantedAbilityIds: string[];
  socketBonuses?: ItemBonus[];
  setId?: string;
  notes?: string;
}

export interface EquipmentLoadout {
  slots: Record<EquipmentSlotKey, EquippedItem | null>;
}

export interface EquipmentItemInput {
  name: string;
  bonuses?: Partial<Record<CoreAttributeKey, number>>;
  grantedAbilityIds: string[];
  notes?: string;
}

export type BackpackItemKind = 'consumable' | 'quest' | 'misc';

export interface BackpackItem {
  id: string;
  name: string;
  kind: BackpackItemKind;
  charges?: number;
  grantedAbilityIds: string[];
  notes?: string;
}

export interface BackpackItemInput {
  name: string;
  kind: BackpackItemKind;
  charges?: number;
  grantedAbilityIds: string[];
  notes?: string;
}

export interface EquipmentStashEntry {
  id: string;
  itemType: 'equipment';
  item: EquippedItem;
  storedAt: string;
}

export interface BackpackStashEntry {
  id: string;
  itemType: 'backpack';
  item: BackpackItem;
  storedAt: string;
}

export type StashEntry = EquipmentStashEntry | BackpackStashEntry;

export interface AbilityDefinition {
  id: string;
  name: string;
  type: AbilityType;
  summary?: string;
  rulesText: string;
  requirements?: string[];
  usageLimit?: string;
  linkedAbilityNames?: string[];
}

export interface AbilityState {
  careerAbilityIds: string[];
  itemAbilityIds: string[];
  activeSetAbilityIds: string[];
  heroAbilityIds: string[];
}

export interface HeroCareer {
  name: string;
  abilityIds: string[];
}

export interface HeroCareerInput {
  name: string;
  abilityIds: string[];
}

export interface ActiveAbilityOrigin {
  kind: 'hero' | 'career' | 'item' | 'backpack' | 'socket' | 'set';
  sourceId: string;
  sourceName: string;
  slot?: string;
  parentItemName?: string;
}

export interface ActiveAbilityEntry {
  ability: AbilityDefinition;
  origins: ActiveAbilityOrigin[];
}

export interface HistoryEntry {
  id: string;
  type:
    | 'attribute'
    | 'gold'
    | 'codeWords'
    | 'equipment'
    | 'backpack'
    | 'stash'
    | 'path'
    | 'career'
    | 'ability';
  message: string;
  createdAt: string;
}

export interface HeroSheet {
  id: string;
  name: string;
  path: HeroPath;
  career?: HeroCareer;
  attributes: AttributeBlock;
  gold: number;
  codeWords: string[];
  notes: string;
  equipment: EquipmentLoadout;
  backpack: BackpackItem[];
  stash: StashEntry[];
  abilities: AbilityState;
  history: HistoryEntry[];
  updatedAt: string;
}

export interface ManualHeroSave {
  id: string;
  name: string;
  hero: HeroSheet;
  createdAt: string;
  updatedAt: string;
}

export type ManualSaveResult =
  | { ok: true; save: ManualHeroSave; overwritten: boolean }
  | { ok: false; message: string };

export type ManualSaveActionResult = { ok: true } | { ok: false; message: string };

export type StashActionResult = { ok: true } | { ok: false; message: string };
