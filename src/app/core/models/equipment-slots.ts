export const EQUIPMENT_SLOT_DEFINITIONS = [
  { key: 'cloak', label: 'cloak' },
  { key: 'head', label: 'head' },
  { key: 'chest', label: 'chest' },
  { key: 'gloves', label: 'gloves' },
  { key: 'main-hand', label: 'main hand' },
  { key: 'left-hand', label: 'left hand' },
  { key: 'talisman', label: 'talisman' },
  { key: 'feet', label: 'feet' },
  { key: 'necklace', label: 'necklace' },
  { key: 'ring-1', label: 'ring' },
  { key: 'ring-2', label: 'ring' }
] as const;

export type EquipmentSlotDefinition = (typeof EQUIPMENT_SLOT_DEFINITIONS)[number];
export type EquipmentSlotKey = EquipmentSlotDefinition['key'];

const EQUIPMENT_SLOT_KEY_SET = new Set<string>(EQUIPMENT_SLOT_DEFINITIONS.map((slot) => slot.key));

export function isEquipmentSlotKey(value: string): value is EquipmentSlotKey {
  return EQUIPMENT_SLOT_KEY_SET.has(value);
}

export function getEquipmentSlotLabel(slot: string): string {
  return EQUIPMENT_SLOT_DEFINITIONS.find((definition) => definition.key === slot)?.label ?? slot;
}
