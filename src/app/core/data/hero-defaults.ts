import { EQUIPMENT_SLOT_DEFINITIONS } from '../models/equipment-slots';
import { HeroSheet } from '../models/hero.models';

const DEFAULT_UPDATED_AT = '1970-01-01T00:00:00.000Z';

function createDefaultEquipmentSlots(): HeroSheet['equipment']['slots'] {
  return EQUIPMENT_SLOT_DEFINITIONS.reduce<HeroSheet['equipment']['slots']>(
    (slots, slot) => ({
      ...slots,
      [slot.key]: null
    }),
    {} as HeroSheet['equipment']['slots']
  );
}

export function createDefaultHero(updatedAt = DEFAULT_UPDATED_AT): HeroSheet {
  return {
    id: 'hero-001',
    name: '',
    path: 'traveller',
    attributes: {
      speed: 0,
      brawn: 0,
      magic: 0,
      armour: 0,
      health: {
        current: 30,
        max: 30
      }
    },
    gold: 0,
    codeWords: [],
    notes: '',
    career: undefined,
    equipment: {
      slots: createDefaultEquipmentSlots()
    },
    backpack: [],
    stash: [],
    abilities: {
      careerAbilityIds: [],
      itemAbilityIds: [],
      activeSetAbilityIds: [],
      heroAbilityIds: []
    },
    history: [],
    updatedAt
  };
}
