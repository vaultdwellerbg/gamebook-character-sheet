import { GENERATED_ABILITIES } from './generated/abilities.generated';
import { AbilityDefinition, CareerDefinition, HeroSheet, ItemBonus } from '../models/hero.models';

export const CAREERS: CareerDefinition[] = [
  {
    id: 'shield-knight',
    name: 'Shield Knight',
    path: 'warrior',
    abilityIds: ['charge', 'parry']
  },
  {
    id: 'thief',
    name: 'Thief',
    path: 'rogue',
    abilityIds: ['backstab', 'feint']
  },
  {
    id: 'battle-mage',
    name: 'Battle Mage',
    path: 'mage',
    abilityIds: ['focus', 'heal']
  }
];

const careerAbilityIds = new Set(CAREERS.flatMap((career) => career.abilityIds));

export const ABILITIES: AbilityDefinition[] = GENERATED_ABILITIES.map((ability) => ({
  ...ability,
  sourceType: careerAbilityIds.has(ability.id) ? 'career' : ability.sourceType
}));

export const SOCKET_BONUS_OPTIONS: ItemBonus[] = [
  {
    id: 'swift-rune',
    kind: 'rune',
    name: 'Rune of Swiftness',
    attributeBonuses: { speed: 1 }
  },
  {
    id: 'bulwark-glyph',
    kind: 'glyph',
    name: 'Glyph of Bulwark',
    attributeBonuses: { armour: 1 }
  },
  {
    id: 'ember-dye',
    kind: 'dye',
    name: 'Ember Dye',
    grantedAbilityIds: ['fire-aura']
  },
  {
    id: 'blood-mark',
    kind: 'special',
    name: 'Blood Mark',
    attributeBonuses: { brawn: 1 },
    grantedAbilityIds: ['leech']
  }
];

export const INITIAL_HERO: HeroSheet = {
  id: 'hero-001',
  name: 'Aren Vale',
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
  gold: 12,
  careerId: undefined,
  equipment: {
    slots: {
      head: null,
      chest: null,
      gloves: null,
      boots: null,
      'main-hand': {
        id: 'iron-sword',
        name: 'Iron Sword',
        slot: 'main-hand',
        bonuses: { brawn: 1 },
        grantedAbilityIds: ['bleed'],
        socketBonuses: []
      },
      'left-hand': null,
      necklace: null,
      ring: null,
      belt: null
    }
  },
  backpack: [
    {
      id: 'healing-flask',
      name: 'Flask of Healing',
      kind: 'consumable',
      charges: 1,
      notes: 'Restore 6 health in combat.'
    },
    {
      id: 'quest-map',
      name: 'Map Fragment',
      kind: 'quest',
      notes: 'A marked route to a ruined chapel.'
    }
  ],
  abilities: {
    careerAbilityIds: [],
    itemAbilityIds: ['bleed'],
    activeSetAbilityIds: []
  },
  history: [
    {
      id: 'history-1',
      type: 'path',
      message: 'Hero sheet created with traveller defaults.',
      createdAt: '2026-04-13T10:00:00.000Z'
    },
    {
      id: 'history-2',
      type: 'backpack',
      message: 'Added Flask of Healing and Map Fragment to the backpack.',
      createdAt: '2026-04-13T10:10:00.000Z'
    }
  ],
  updatedAt: '2026-04-13T10:10:00.000Z'
};
