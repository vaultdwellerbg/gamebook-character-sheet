import { TestBed } from '@angular/core/testing';
import { EQUIPMENT_SLOT_DEFINITIONS } from '../models/equipment-slots';
import { EquippedItem, ItemBonus } from '../models/hero.models';
import { HeroStoreService } from './hero-store.service';

describe('HeroStoreService', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  const manualSavesStorageKey = 'gamebook-character-sheet.manual-saves';
  let service: HeroStoreService;

  beforeEach(() => {
    localStorage.removeItem(storageKey);
    localStorage.removeItem(manualSavesStorageKey);
    TestBed.configureTestingModule({
      providers: [HeroStoreService]
    });
    service = TestBed.inject(HeroStoreService);
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
    localStorage.removeItem(manualSavesStorageKey);
  });

  it('starts with a blank traveller hero shell and predefined abilities', () => {
    expect(service.hero().path).toBe('traveller');
    expect(service.hero().name).toBe('');
    expect(service.hero().attributes.health.current).toBe(30);
    expect(service.hero().gold).toBe(0);
    expect(Object.keys(service.hero().equipment.slots)).toEqual(
      EQUIPMENT_SLOT_DEFINITIONS.map((slot) => slot.key)
    );
    expect(Object.keys(service.hero().equipment.slots)).not.toContain('boots');
    expect(Object.keys(service.hero().equipment.slots)).not.toContain('belt');
    expect(Object.keys(service.hero().equipment.slots)).not.toContain('ring');
    expect(Object.values(service.hero().equipment.slots).every((item) => item === null)).toBeTrue();
    expect(service.hero().backpack).toEqual([]);
    expect(service.hero().stash).toEqual([]);
    expect(service.hero().history).toEqual([]);
    expect(service.hero().abilities.itemAbilityIds).toEqual([]);
    expect(service.hero().abilities.heroAbilityIds).toEqual([]);
    expect(service.socketBonusOptions()).toEqual([]);
    expect(service.abilities().length).toBeGreaterThan(100);
    expect(service.hero().codeWords).toEqual([]);
    expect(service.hero().notes).toBe('');
    expect(service.hero().career).toBeUndefined();
    expect(service.currentCareer()).toBeUndefined();
    expect(service.currentCareerAbilities()).toEqual([]);
  });

  it('updates hero name exactly without adding history', () => {
    const historyCount = service.hero().history.length;
    const updatedAt = service.hero().updatedAt;

    expect(service.updateHeroName('Mira Vale')).toBeTrue();

    expect(service.hero().name).toBe('Mira Vale');
    expect(service.hero().updatedAt).not.toBe(updatedAt);
    expect(service.hero().history.length).toBe(historyCount);

    const unchangedUpdatedAt = service.hero().updatedAt;

    expect(service.updateHeroName('Mira Vale')).toBeFalse();
    expect(service.hero().updatedAt).toBe(unchangedUpdatedAt);
    expect(service.hero().history.length).toBe(historyCount);

    expect(service.updateHeroName('')).toBeTrue();
    expect(service.hero().name).toBe('');
    expect(service.hero().history.length).toBe(historyCount);
  });

  it('sets a career and exposes its abilities', () => {
    const historyCount = service.hero().history.length;

    expect(
      service.setCareer({ name: '  Field Medic  ', abilityIds: ['heal', 'focus'] })
    ).toBeTrue();

    expect(service.hero().career).toEqual({ name: 'Field Medic', abilityIds: ['heal', 'focus'] });
    expect(service.hero().abilities.careerAbilityIds).toEqual(['heal', 'focus']);
    expect(service.currentCareer()?.name).toBe('Field Medic');
    expect(service.currentCareerAbilities().map((ability) => ability.id)).toEqual([
      'focus',
      'heal'
    ]);
    expect(service.hero().history.length).toBe(historyCount + 1);
    expect(service.hero().history[0]?.message).toBe('Career set to Field Medic.');
  });

  it('keeps a career when path changes', () => {
    expect(service.setCareer({ name: 'Thief', abilityIds: ['backstab', 'feint'] })).toBeTrue();

    service.updatePath('mage');

    expect(service.hero().path).toBe('mage');
    expect(service.hero().career).toEqual({ name: 'Thief', abilityIds: ['backstab', 'feint'] });
    expect(service.currentCareerAbilities().map((ability) => ability.id)).toEqual([
      'backstab',
      'feint'
    ]);
  });

  it('rejects empty career names without changing history', () => {
    const historyCount = service.hero().history.length;

    expect(service.setCareer({ name: '   ', abilityIds: ['heal'] })).toBeFalse();

    expect(service.hero().career).toBeUndefined();
    expect(service.hero().abilities.careerAbilityIds).toEqual([]);
    expect(service.hero().history.length).toBe(historyCount);
  });

  it('filters duplicate, invalid, and over-limit career abilities', () => {
    expect(
      service.setCareer({
        name: 'Battle Scholar',
        abilityIds: ['heal', 'missing-ability', 'heal', 'focus', 'fire-aura']
      })
    ).toBeTrue();

    expect(service.hero().career).toEqual({
      name: 'Battle Scholar',
      abilityIds: ['heal', 'focus']
    });
    expect(service.hero().abilities.careerAbilityIds).toEqual(['heal', 'focus']);
  });

  it('adds and removes unique hero abilities with active origins and history', () => {
    const initialHistoryCount = service.hero().history.length;

    expect(service.addHeroAbility('prophecy')).toBeTrue();
    expect(service.hero().abilities.heroAbilityIds).toEqual(['prophecy']);
    expect(service.activeAbilityEntries().find((entry) => entry.ability.id === 'prophecy')).toEqual(
      jasmine.objectContaining({
        origins: [
          jasmine.objectContaining({
            kind: 'hero',
            sourceId: service.hero().id,
            sourceName: 'Hero'
          })
        ]
      })
    );
    expect(service.hero().history.length).toBe(initialHistoryCount + 1);
    expect(service.hero().history[0]?.message).toBe('Prophecy added to the hero.');

    const updatedAt = service.hero().updatedAt;
    const historyCount = service.hero().history.length;

    expect(service.addHeroAbility('prophecy')).toBeFalse();
    expect(service.addHeroAbility('missing-ability')).toBeFalse();
    expect(service.hero().updatedAt).toBe(updatedAt);
    expect(service.hero().history.length).toBe(historyCount);

    expect(service.removeHeroAbility('prophecy')).toBeTrue();
    expect(service.hero().abilities.heroAbilityIds).toEqual([]);
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('prophecy');
    expect(service.hero().history[0]?.message).toBe('Prophecy removed from the hero.');

    const removedHistoryCount = service.hero().history.length;
    expect(service.removeHeroAbility('prophecy')).toBeFalse();
    expect(service.hero().history.length).toBe(removedHistoryCount);
  });

  it('removes only the hero origin when another source grants the same ability', () => {
    expect(service.addHeroAbility('prophecy')).toBeTrue();
    expect(service.setCareer({ name: 'Oracle', abilityIds: ['prophecy'] })).toBeTrue();

    expect(service.removeHeroAbility('prophecy')).toBeTrue();

    const prophecy = service
      .activeAbilityEntries()
      .find((entry) => entry.ability.id === 'prophecy');
    expect(prophecy?.origins).toEqual([
      jasmine.objectContaining({ kind: 'career', sourceName: 'Oracle' })
    ]);
  });

  it('allows careers with zero or one attached ability', () => {
    expect(service.setCareer({ name: 'Scholar', abilityIds: [] })).toBeTrue();

    expect(service.currentCareerAbilities()).toEqual([]);

    expect(service.setCareer({ name: 'Scholar', abilityIds: ['focus'] })).toBeTrue();

    expect(service.currentCareerAbilities().map((ability) => ability.id)).toEqual(['focus']);
  });

  it('skips no-op career saves and clears careers', () => {
    expect(service.setCareer({ name: 'Field Medic', abilityIds: ['heal'] })).toBeTrue();
    const historyCount = service.hero().history.length;

    expect(service.setCareer({ name: 'Field Medic', abilityIds: ['heal'] })).toBeFalse();

    expect(service.hero().history.length).toBe(historyCount);

    expect(service.clearCareer()).toBeTrue();

    expect(service.hero().career).toBeUndefined();
    expect(service.hero().abilities.careerAbilityIds).toEqual([]);
    expect(service.currentCareerAbilities()).toEqual([]);
    expect(service.hero().history[0]?.message).toBe('Career cleared.');

    const clearedHistoryCount = service.hero().history.length;

    expect(service.clearCareer()).toBeFalse();
    expect(service.hero().history.length).toBe(clearedHistoryCount);
  });

  it('adjusts maximum health without restoring current health', () => {
    const updatedAt = service.hero().updatedAt;
    const historyCount = service.hero().history.length;

    expect(service.adjustMaximumHealth(5)).toBeTrue();

    expect(service.hero().attributes.health).toEqual({ current: 30, max: 35 });
    expect(service.hero().updatedAt).not.toBe(updatedAt);
    expect(service.hero().history.length).toBe(historyCount + 1);
    expect(service.hero().history[0]?.message).toBe('Maximum health increased by 5.');

    expect(service.adjustCombatHealth(-5)).toBeTrue();
    expect(service.adjustMaximumHealth(5)).toBeTrue();

    expect(service.hero().attributes.health).toEqual({ current: 25, max: 40 });
  });

  it('clamps current health when maximum health decreases and rejects invalid changes', () => {
    const historyCount = service.hero().history.length;

    expect(service.adjustMaximumHealth(-10)).toBeTrue();
    expect(service.hero().attributes.health).toEqual({ current: 20, max: 20 });
    expect(service.hero().history[0]?.message).toBe('Maximum health decreased by 10.');

    expect(service.adjustMaximumHealth(-999)).toBeTrue();
    expect(service.hero().attributes.health).toEqual({ current: 1, max: 1 });
    expect(service.hero().history[0]?.message).toBe('Maximum health decreased by 19.');

    const unchangedUpdatedAt = service.hero().updatedAt;
    const unchangedHistoryCount = service.hero().history.length;

    expect(service.adjustMaximumHealth(-1)).toBeFalse();
    expect(service.adjustMaximumHealth(Number.NaN)).toBeFalse();
    expect(service.adjustMaximumHealth(Number.POSITIVE_INFINITY)).toBeFalse();
    expect(service.hero().attributes.health).toEqual({ current: 1, max: 1 });
    expect(service.hero().updatedAt).toBe(unchangedUpdatedAt);
    expect(service.hero().history.length).toBe(unchangedHistoryCount);
    expect(service.hero().history.length).toBe(historyCount + 2);
  });

  it('sets gold directly and records history only when the value changes', () => {
    const historyCount = service.hero().history.length;

    expect(service.setGold(25)).toBeTrue();

    expect(service.hero().gold).toBe(25);
    expect(service.hero().history.length).toBe(historyCount + 1);
    expect(service.hero().history[0]?.message).toBe('Gold set to 25.');

    const unchangedHistoryCount = service.hero().history.length;

    expect(service.setGold(25)).toBeFalse();
    expect(service.hero().history.length).toBe(unchangedHistoryCount);
  });

  it('truncates decimal direct gold values before saving', () => {
    expect(service.setGold(19.75)).toBeTrue();

    expect(service.hero().gold).toBe(19);
    expect(service.hero().history[0]?.message).toBe('Gold set to 19.');
  });

  it('floors negative direct gold values from a positive value and rejects invalid direct gold values', () => {
    service.setGold(5);

    expect(service.setGold(-5)).toBeTrue();
    expect(service.hero().gold).toBe(0);
    expect(service.hero().history[0]?.message).toBe('Gold set to 0.');

    const historyCount = service.hero().history.length;

    expect(service.setGold(Number.NaN)).toBeFalse();
    expect(service.hero().gold).toBe(0);
    expect(service.hero().history.length).toBe(historyCount);
  });

  it('adds trimmed code words and rejects empty or duplicate values without history', () => {
    const historyCount = service.hero().history.length;

    expect(service.addCodeWord('  Dragon  ')).toBeTrue();

    expect(service.hero().codeWords).toEqual(['Dragon']);
    expect(service.hero().history.length).toBe(historyCount + 1);
    expect(service.hero().history[0]?.message).toBe('Code word added: Dragon.');

    const unchangedHistoryCount = service.hero().history.length;

    expect(service.addCodeWord('dragon')).toBeFalse();
    expect(service.addCodeWord('   ')).toBeFalse();
    expect(service.hero().codeWords).toEqual(['Dragon']);
    expect(service.hero().history.length).toBe(unchangedHistoryCount);
  });

  it('removes code words case-insensitively and records the stored display value', () => {
    service.addCodeWord('Dragon');
    const historyCount = service.hero().history.length;

    expect(service.removeCodeWord('dragon')).toBeTrue();

    expect(service.hero().codeWords).toEqual([]);
    expect(service.hero().history.length).toBe(historyCount + 1);
    expect(service.hero().history[0]?.message).toBe('Code word removed: Dragon.');

    const unchangedHistoryCount = service.hero().history.length;

    expect(service.removeCodeWord('missing')).toBeFalse();
    expect(service.hero().history.length).toBe(unchangedHistoryCount);
  });

  it('updates hero notes without trimming or adding history', () => {
    const historyCount = service.hero().history.length;
    const updatedAt = service.hero().updatedAt;

    expect(service.updateHeroNotes('First clue\nSecond clue  ')).toBeTrue();

    expect(service.hero().notes).toBe('First clue\nSecond clue  ');
    expect(service.hero().updatedAt).not.toBe(updatedAt);
    expect(service.hero().history.length).toBe(historyCount);

    const unchangedUpdatedAt = service.hero().updatedAt;

    expect(service.updateHeroNotes('First clue\nSecond clue  ')).toBeFalse();
    expect(service.hero().updatedAt).toBe(unchangedUpdatedAt);
    expect(service.hero().history.length).toBe(historyCount);
  });

  it('starts without item-backed active abilities', () => {
    const activeIds = service.activeAbilities().map((ability) => ability.id);
    expect(activeIds).not.toContain('bleed');
  });

  it('equips and unequips equipment items with derived stat and ability updates', () => {
    service.saveEquippedItem('main-hand', {
      name: 'Oak Wand',
      bonuses: { magic: 1 },
      grantedAbilityIds: ['heal'],
      notes: 'A carved wand that channels minor restoration.'
    });

    expect(service.hero().equipment.slots['main-hand']?.name).toBe('Oak Wand');
    expect(service.totalAttributes().brawn).toBe(0);
    expect(service.totalAttributes().magic).toBe(1);
    expect(service.activeAbilities().map((ability) => ability.id)).toContain('heal');
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('bleed');

    service.unequipItem('main-hand');

    expect(service.hero().equipment.slots['main-hand']).toBeNull();
    expect(service.totalAttributes().magic).toBe(0);
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('heal');
  });

  it('supports feet and both ring slots while rejecting unknown equipment slots', () => {
    expect(
      service.saveEquippedItem('feet', {
        name: 'Silent Boots',
        bonuses: { speed: 1 },
        grantedAbilityIds: []
      })
    ).toBeTrue();
    expect(
      service.saveEquippedItem('ring-1', {
        name: 'Amber Ring',
        grantedAbilityIds: ['charm']
      })
    ).toBeTrue();
    expect(
      service.saveEquippedItem('ring-2', {
        name: 'Moon Ring',
        grantedAbilityIds: ['focus']
      })
    ).toBeTrue();

    expect(service.hero().equipment.slots.feet?.slot).toBe('feet');
    expect(service.hero().equipment.slots['ring-1']?.name).toBe('Amber Ring');
    expect(service.hero().equipment.slots['ring-2']?.name).toBe('Moon Ring');
    expect(
      service.saveEquippedItem('ring', {
        name: 'Legacy Ring',
        grantedAbilityIds: []
      })
    ).toBeFalse();
    expect('ring' in service.hero().equipment.slots).toBeFalse();
  });

  it('tracks the active origin of equipped and career abilities', () => {
    service.setCareer({ name: 'Battle Mage', abilityIds: ['heal'] });
    importHeroWithEquipmentItem({
      ...createIronSword(),
      socketBonuses: [createEmberDye()]
    });

    const healEntry = service.activeAbilityEntries().find((entry) => entry.ability.id === 'heal');
    const bleedEntry = service.activeAbilityEntries().find((entry) => entry.ability.id === 'bleed');
    const fireAuraEntry = service
      .activeAbilityEntries()
      .find((entry) => entry.ability.id === 'fire-aura');

    expect(healEntry?.origins).toEqual([
      jasmine.objectContaining({
        kind: 'career',
        sourceId: 'custom-career',
        sourceName: 'Battle Mage'
      })
    ]);
    expect(bleedEntry?.origins).toEqual([
      jasmine.objectContaining({
        kind: 'item',
        sourceId: 'iron-sword',
        sourceName: 'Iron Sword',
        slot: 'main-hand'
      })
    ]);
    expect(fireAuraEntry?.origins).toEqual([
      jasmine.objectContaining({
        kind: 'socket',
        sourceId: 'test-ember-dye',
        sourceName: 'Ember Dye',
        slot: 'main-hand',
        parentItemName: 'Iron Sword'
      })
    ]);
  });

  it('applies imported socket bonus attributes and granted abilities', () => {
    importHeroWithEquipmentItem({
      ...createIronSword(),
      socketBonuses: [createSwiftRune(), createEmberDye()]
    });

    expect(service.attributeBonusTotals().speed).toBe(1);
    expect(service.attributeBonusTotals().brawn).toBe(1);
    expect(service.totalAttributes().speed).toBe(1);
    expect(service.activeAbilities().map((ability) => ability.id)).toContain('fire-aura');
  });

  it('keeps total attributes at the bonus floor when the base attribute is zero', () => {
    equipIronSword();

    expect(service.hero().attributes.brawn).toBe(0);
    expect(service.attributeBonusTotals().brawn).toBe(1);
    expect(service.totalAttributes().brawn).toBe(1);
  });

  it('decrements base attributes without dropping totals below item bonuses', () => {
    importHeroWithEquipmentItem({
      ...createIronSword({ bonuses: {} }),
      socketBonuses: [createSwiftRune()]
    });
    expect(service.adjustAttribute('speed', 1)).toBeTrue();
    expect(service.totalAttributes().speed).toBe(2);

    expect(service.adjustAttribute('speed', -1)).toBeTrue();

    expect(service.hero().attributes.speed).toBe(0);
    expect(service.totalAttributes().speed).toBe(1);
  });

  it('does not add history when decrementing an attribute already at its base floor', () => {
    const historyCount = service.hero().history.length;

    expect(service.adjustAttribute('speed', -1)).toBeFalse();

    expect(service.hero().attributes.speed).toBe(0);
    expect(service.hero().history.length).toBe(historyCount);
  });

  it('does not attach socket bonuses while no predefined socket bonus options exist', () => {
    equipIronSword();
    service.attachSocketBonus('main-hand', 'test-swift-rune');

    expect(service.hero().equipment.slots['main-hand']?.socketBonuses).toEqual([]);
    expect(service.totalAttributes().brawn).toBe(1);
    expect(service.totalAttributes().speed).toBe(0);
  });

  it('removes imported socket bonus effects cleanly', () => {
    importHeroWithEquipmentItem({
      ...createIronSword(),
      socketBonuses: [createBloodMark()]
    });

    service.removeSocketBonus('main-hand', 'test-blood-mark');

    expect(service.totalAttributes().brawn).toBe(1);
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('leech');
  });

  it('adds and removes backpack items while respecting the five-slot limit', () => {
    expect(
      service.addBackpackItem({
        name: 'Smoke Bomb',
        kind: 'consumable',
        charges: 1,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    expect(
      service.addBackpackItem({
        name: 'Lockpick Case',
        kind: 'misc',
        charges: 3,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    expect(
      service.addBackpackItem({
        name: 'Reserve Flask',
        kind: 'consumable',
        charges: 1,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    expect(
      service.addBackpackItem({
        name: 'Torch Kit',
        kind: 'misc',
        charges: 2,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    expect(
      service.addBackpackItem({ name: 'Field Rations', kind: 'consumable', grantedAbilityIds: [] })
    ).toBeTrue();
    expect(service.hero().backpack.length).toBe(5);
    expect(service.backpackSlotsRemaining()).toBe(0);
    expect(
      service.addBackpackItem({ name: 'Map Fragment', kind: 'quest', grantedAbilityIds: [] })
    ).toBeFalse();

    const smokeBomb = service.hero().backpack.find((item) => item.name === 'Smoke Bomb');
    if (!smokeBomb) {
      fail('Expected Smoke Bomb to be in the backpack.');
      return;
    }

    service.removeBackpackItem(smokeBomb.id);

    expect(service.hero().backpack.length).toBe(4);
    expect(service.backpackSlotsRemaining()).toBe(1);
  });

  it('tracks backpack item uses only for consumables', () => {
    expect(
      service.addBackpackItem({
        name: 'Traveler Rope',
        kind: 'consumable',
        charges: 3,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    expect(
      service.addBackpackItem({
        name: 'Lockpick Case',
        kind: 'misc',
        charges: 5,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    expect(
      service.addBackpackItem({
        name: 'Map Fragment',
        kind: 'quest',
        charges: 2,
        grantedAbilityIds: []
      })
    ).toBeTrue();

    expect(service.hero().backpack.find((item) => item.name === 'Traveler Rope')?.charges).toBe(3);
    expect(service.hero().backpack.find((item) => item.name === 'Lockpick Case')?.charges).toBe(
      undefined
    );
    expect(service.hero().backpack.find((item) => item.name === 'Map Fragment')?.charges).toBe(
      undefined
    );
  });

  it('clears backpack item uses when editing a consumable into a quest or misc item', () => {
    expect(
      service.addBackpackItem({
        name: 'Traveler Rope',
        kind: 'consumable',
        charges: 3,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    expect(
      service.addBackpackItem({
        name: 'Old Tonic',
        kind: 'consumable',
        charges: 2,
        grantedAbilityIds: []
      })
    ).toBeTrue();

    const rope = service.hero().backpack.find((item) => item.name === 'Traveler Rope');
    const tonic = service.hero().backpack.find((item) => item.name === 'Old Tonic');
    if (!rope || !tonic) {
      fail('Expected test backpack items to be present.');
      return;
    }

    expect(
      service.updateBackpackItem(rope.id, {
        name: 'Traveler Rope Bundle',
        kind: 'misc',
        charges: 99,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    expect(
      service.updateBackpackItem(tonic.id, {
        name: 'Old Tonic Label',
        kind: 'quest',
        charges: 99,
        grantedAbilityIds: []
      })
    ).toBeTrue();

    expect(service.hero().backpack.find((item) => item.id === rope.id)?.charges).toBeUndefined();
    expect(service.hero().backpack.find((item) => item.id === tonic.id)?.charges).toBeUndefined();
  });

  it('adds backpack item abilities as active abilities while carried', () => {
    expect(
      service.addBackpackItem({
        name: 'Field Manual',
        kind: 'misc',
        charges: 1,
        grantedAbilityIds: ['heal', '', 'heal', 'missing-ability', 'focus']
      })
    ).toBeTrue();

    const item = service.hero().backpack.find((candidate) => candidate.name === 'Field Manual');
    const activeIds = service.activeAbilities().map((ability) => ability.id);
    const healEntry = service.activeAbilityEntries().find((entry) => entry.ability.id === 'heal');

    expect(item?.grantedAbilityIds).toEqual(['heal', 'missing-ability', 'focus']);
    expect(service.hero().abilities.itemAbilityIds).toEqual(['heal', 'missing-ability', 'focus']);
    expect(activeIds).toContain('heal');
    expect(activeIds).toContain('focus');
    expect(activeIds).not.toContain('missing-ability');
    expect(healEntry?.origins).toEqual([
      jasmine.objectContaining({
        kind: 'backpack',
        sourceId: item?.id,
        sourceName: 'Field Manual'
      })
    ]);
  });

  it('updates and removes backpack item abilities from active abilities', () => {
    expect(
      service.addBackpackItem({
        name: 'Field Manual',
        kind: 'misc',
        charges: 1,
        grantedAbilityIds: ['heal']
      })
    ).toBeTrue();

    const item = service.hero().backpack.find((candidate) => candidate.name === 'Field Manual');
    if (!item) {
      fail('Expected Field Manual to be in the backpack.');
      return;
    }

    expect(service.activeAbilities().map((ability) => ability.id)).toContain('heal');

    expect(
      service.updateBackpackItem(item.id, {
        name: 'Field Manual',
        kind: 'misc',
        charges: 1,
        grantedAbilityIds: ['bleed']
      })
    ).toBeTrue();

    expect(service.hero().backpack[0]?.grantedAbilityIds).toEqual(['bleed']);
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('heal');
    expect(service.activeAbilities().map((ability) => ability.id)).toContain('bleed');

    expect(service.removeBackpackItem(item.id)).toBeTrue();

    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('bleed');
    expect(service.hero().abilities.itemAbilityIds).toEqual([]);
  });

  it('deactivates backpack item abilities while stashed and restores them on re-equip', () => {
    expect(
      service.addBackpackItem({
        name: 'Field Manual',
        kind: 'misc',
        charges: 1,
        grantedAbilityIds: ['heal']
      })
    ).toBeTrue();

    const item = service.hero().backpack[0];

    expect(service.activeAbilities().map((ability) => ability.id)).toContain('heal');
    expect(service.stashBackpackItem(item.id).ok).toBeTrue();

    expect(service.hero().backpack).toEqual([]);
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('heal');
    expect(service.hero().abilities.itemAbilityIds).toEqual([]);
    expect(service.hero().stash[0]?.item).toEqual(
      jasmine.objectContaining({ name: 'Field Manual', grantedAbilityIds: ['heal'] })
    );

    const entry = service.hero().stash[0];
    if (!entry) {
      fail('Expected Field Manual to be stashed.');
      return;
    }

    expect(service.reequipStashItem(entry.id).ok).toBeTrue();

    expect(service.activeAbilities().map((ability) => ability.id)).toContain('heal');
    expect(service.hero().abilities.itemAbilityIds).toEqual(['heal']);
  });

  it('stashes equipment and removes its active bonuses and abilities', () => {
    equipIronSword();

    expect(service.attributeBonusTotals().brawn).toBe(1);
    expect(service.activeAbilities().map((ability) => ability.id)).toContain('bleed');

    const result = service.stashEquipmentItem('main-hand');

    expect(result.ok).toBeTrue();
    expect(service.hero().equipment.slots['main-hand']).toBeNull();
    expect(service.hero().stash.length).toBe(1);
    expect(service.hero().stash[0]?.item.name).toBe('Iron Sword');
    expect(service.attributeBonusTotals().brawn).toBe(0);
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('bleed');
    expect(service.stashSlotsRemaining()).toBe(3);
  });

  it('keeps socket bonus effects inactive while equipment is stashed and restores them on re-equip', () => {
    importHeroWithEquipmentItem({
      ...createIronSword(),
      socketBonuses: [createSwiftRune(), createEmberDye()]
    });

    expect(service.attributeBonusTotals().speed).toBe(1);
    expect(service.attributeBonusTotals().brawn).toBe(1);
    expect(service.activeAbilities().map((ability) => ability.id)).toContain('fire-aura');

    expect(service.stashEquipmentItem('main-hand').ok).toBeTrue();

    expect(service.attributeBonusTotals().speed).toBe(0);
    expect(service.attributeBonusTotals().brawn).toBe(0);
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('fire-aura');
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('bleed');

    const entry = service.hero().stash[0];
    if (!entry || entry.itemType !== 'equipment') {
      fail('Expected Iron Sword to be stashed as equipment.');
      return;
    }

    expect(service.reequipStashItem(entry.id).ok).toBeTrue();

    expect(service.attributeBonusTotals().speed).toBe(1);
    expect(service.attributeBonusTotals().brawn).toBe(1);
    expect(service.activeAbilities().map((ability) => ability.id)).toContain('fire-aura');
    expect(service.activeAbilities().map((ability) => ability.id)).toContain('bleed');
  });

  it('stashes backpack items and removes them from the backpack', () => {
    const item = addFlaskOfHealing();

    const result = service.stashBackpackItem(item.id);

    expect(result.ok).toBeTrue();
    expect(service.hero().backpack.some((candidate) => candidate.id === item.id)).toBeFalse();
    expect(service.hero().stash[0]).toEqual(
      jasmine.objectContaining({
        itemType: 'backpack',
        item: jasmine.objectContaining({ name: 'Flask of Healing' })
      })
    );
  });

  it('enforces the four-object safe house limit', () => {
    equipIronSword();
    addFlaskOfHealing();
    addBackpackItem('Map Fragment', 'quest');

    expect(service.stashEquipmentItem('main-hand').ok).toBeTrue();

    for (const item of [...service.hero().backpack]) {
      expect(service.stashBackpackItem(item.id).ok).toBeTrue();
    }

    expect(
      service.addBackpackItem({ name: 'Smoke Bomb', kind: 'consumable', grantedAbilityIds: [] })
    ).toBeTrue();
    const smokeBomb = service.hero().backpack.find((item) => item.name === 'Smoke Bomb');
    if (!smokeBomb) {
      fail('Expected Smoke Bomb to be in the backpack.');
      return;
    }

    expect(service.stashBackpackItem(smokeBomb.id).ok).toBeTrue();
    expect(service.hero().stash.length).toBe(service.maxStashItems);
    expect(service.stashSlotsRemaining()).toBe(0);

    service.saveEquippedItem('head', {
      name: 'Scout Hood',
      bonuses: { speed: 1 },
      grantedAbilityIds: []
    });

    const result = service.stashEquipmentItem('head');

    expect(result.ok).toBeFalse();
    expect(service.hero().equipment.slots['head']?.name).toBe('Scout Hood');
  });

  it('deletes stashed items without changing current equipment or backpack items', () => {
    const item = addFlaskOfHealing();
    const result = service.stashBackpackItem(item.id);

    expect(result.ok).toBeTrue();

    const entry = service.hero().stash[0];
    if (!entry) {
      fail('Expected a stashed item.');
      return;
    }

    service.saveEquippedItem('head', {
      name: 'Scout Hood',
      bonuses: { speed: 1 },
      grantedAbilityIds: []
    });

    const deleteResult = service.deleteStashItem(entry.id);

    expect(deleteResult.ok).toBeTrue();
    expect(service.hero().stash).toEqual([]);
    expect(service.hero().equipment.slots['head']?.name).toBe('Scout Hood');
    expect(service.hero().backpack.some((candidate) => candidate.id === item.id)).toBeFalse();
  });

  it('re-equips stashed equipment into an empty slot', () => {
    equipIronSword();

    expect(service.stashEquipmentItem('main-hand').ok).toBeTrue();

    const entry = service.hero().stash[0];
    if (!entry || entry.itemType !== 'equipment') {
      fail('Expected Iron Sword to be stashed as equipment.');
      return;
    }

    const result = service.reequipStashItem(entry.id);

    expect(result.ok).toBeTrue();
    expect(service.hero().equipment.slots['main-hand']?.name).toBe('Iron Sword');
    expect(service.hero().stash).toEqual([]);
    expect(service.activeAbilities().map((ability) => ability.id)).toContain('bleed');
  });

  it('re-equips stashed equipment by swapping occupied equipment back into the safe house', () => {
    equipIronSword();

    expect(service.stashEquipmentItem('main-hand').ok).toBeTrue();

    const entry = service.hero().stash[0];
    if (!entry || entry.itemType !== 'equipment') {
      fail('Expected Iron Sword to be stashed as equipment.');
      return;
    }

    service.saveEquippedItem('main-hand', {
      name: 'Oak Wand',
      bonuses: { magic: 1 },
      grantedAbilityIds: ['heal']
    });

    const result = service.reequipStashItem(entry.id);

    expect(result.ok).toBeTrue();
    expect(service.hero().equipment.slots['main-hand']?.name).toBe('Iron Sword');
    expect(service.hero().stash.length).toBe(1);
    expect(service.hero().stash[0]?.item.name).toBe('Oak Wand');
    expect(service.activeAbilities().map((ability) => ability.id)).toContain('bleed');
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('heal');
  });

  it('re-equips stashed backpack items only when the backpack has room', () => {
    const item = addFlaskOfHealing();
    expect(service.stashBackpackItem(item.id).ok).toBeTrue();

    const entry = service.hero().stash[0];
    if (!entry || entry.itemType !== 'backpack') {
      fail('Expected Flask of Healing to be stashed as a backpack item.');
      return;
    }

    const result = service.reequipStashItem(entry.id);

    expect(result.ok).toBeTrue();
    expect(service.hero().stash).toEqual([]);
    expect(service.hero().backpack.some((candidate) => candidate.id === item.id)).toBeTrue();

    expect(service.stashBackpackItem(item.id).ok).toBeTrue();
    expect(
      service.addBackpackItem({ name: 'Smoke Bomb', kind: 'consumable', grantedAbilityIds: [] })
    ).toBeTrue();
    expect(
      service.addBackpackItem({ name: 'Lockpick Case', kind: 'misc', grantedAbilityIds: [] })
    ).toBeTrue();
    expect(
      service.addBackpackItem({
        name: 'Reserve Flask',
        kind: 'consumable',
        grantedAbilityIds: []
      })
    ).toBeTrue();
    expect(
      service.addBackpackItem({ name: 'Torch Kit', kind: 'misc', grantedAbilityIds: [] })
    ).toBeTrue();
    expect(
      service.addBackpackItem({ name: 'Field Rations', kind: 'consumable', grantedAbilityIds: [] })
    ).toBeTrue();
    expect(service.backpackSlotsRemaining()).toBe(0);

    const blockedEntry = service.hero().stash[0];
    if (!blockedEntry) {
      fail('Expected a stashed backpack item.');
      return;
    }

    const blockedResult = service.reequipStashItem(blockedEntry.id);

    expect(blockedResult.ok).toBeFalse();
    expect(service.hero().stash.length).toBe(1);
    expect(service.hero().backpack.some((candidate) => candidate.id === item.id)).toBeFalse();
  });

  it('returns failure results for invalid stash actions without changing the hero', () => {
    const initialHero = service.hero();

    expect(service.stashEquipmentItem('head')).toEqual(
      jasmine.objectContaining({ ok: false, message: 'No item is equipped in that slot.' })
    );
    expect(service.stashBackpackItem('missing-backpack-item')).toEqual(
      jasmine.objectContaining({ ok: false, message: 'That backpack item was not found.' })
    );
    expect(service.deleteStashItem('missing-stash-item')).toEqual(
      jasmine.objectContaining({ ok: false, message: 'That safe house item was not found.' })
    );
    expect(service.reequipStashItem('missing-stash-item')).toEqual(
      jasmine.objectContaining({ ok: false, message: 'That safe house item was not found.' })
    );
    expect(service.hero()).toEqual(initialHero);
  });

  it('updates backpack item uses and notes in place', () => {
    const existingItem = addFlaskOfHealing();

    const existingItemId = existingItem.id;
    const result = service.updateBackpackItem(existingItemId, {
      name: 'Flask of Healing',
      kind: 'consumable',
      charges: 0,
      grantedAbilityIds: [],
      notes: 'Spent during the last fight.'
    });

    expect(result).toBeTrue();
    expect(service.hero().backpack.find((item) => item.id === existingItemId)?.charges).toBe(0);
    expect(service.hero().backpack.find((item) => item.id === existingItemId)?.notes).toBe(
      'Spent during the last fight.'
    );
  });

  it('consumes consumable backpack charges and removes the item after its final use', () => {
    expect(
      service.addBackpackItem({
        name: 'Healing Tonic',
        kind: 'consumable',
        charges: 2,
        grantedAbilityIds: ['heal']
      })
    ).toBeTrue();
    const item = findBackpackItem('Healing Tonic');

    if (!item) {
      fail('Expected Healing Tonic to be in the backpack.');
      return;
    }

    expect(service.activeAbilities().map((ability) => ability.id)).toContain('heal');
    expect(service.consumeBackpackItem(item.id)).toBeTrue();
    expect(service.hero().backpack.find((candidate) => candidate.id === item.id)?.charges).toBe(1);
    expect(service.activeAbilities().map((ability) => ability.id)).toContain('heal');
    expect(service.hero().history[0]).toEqual(
      jasmine.objectContaining({
        type: 'backpack',
        message: 'Healing Tonic used. 1 use remaining.'
      })
    );

    expect(service.consumeBackpackItem(item.id)).toBeTrue();
    expect(service.hero().backpack.some((candidate) => candidate.id === item.id)).toBeFalse();
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('heal');
    expect(service.hero().history[0]).toEqual(
      jasmine.objectContaining({
        type: 'backpack',
        message: 'Healing Tonic used and removed from the backpack.'
      })
    );
  });

  it('rejects invalid, empty, and non-consumable backpack item uses without changing history', () => {
    expect(
      service.addBackpackItem({
        name: 'Empty Tonic',
        kind: 'consumable',
        charges: 0,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    expect(
      service.addBackpackItem({
        name: 'Quest Map',
        kind: 'quest',
        grantedAbilityIds: []
      })
    ).toBeTrue();
    const emptyTonic = findBackpackItem('Empty Tonic');
    const questMap = findBackpackItem('Quest Map');

    if (!emptyTonic || !questMap) {
      fail('Expected test backpack items to be added.');
      return;
    }

    const historyLength = service.hero().history.length;
    const backpackBeforeUse = service.hero().backpack;

    expect(service.consumeBackpackItem('missing-item')).toBeFalse();
    expect(service.consumeBackpackItem(emptyTonic.id)).toBeFalse();
    expect(service.consumeBackpackItem(questMap.id)).toBeFalse();
    expect(service.hero().backpack).toEqual(backpackBeforeUse);
    expect(service.hero().history.length).toBe(historyLength);
  });

  it('rejects malformed consumable charges from imported hero data without changing history', () => {
    const importedHero = JSON.parse(service.exportHero()) as Record<string, unknown>;
    importedHero['backpack'] = [
      {
        id: 'negative-tonic',
        name: 'Negative Tonic',
        kind: 'consumable',
        charges: -1,
        grantedAbilityIds: []
      },
      {
        id: 'fractional-tonic',
        name: 'Fractional Tonic',
        kind: 'consumable',
        charges: 1.5,
        grantedAbilityIds: []
      },
      {
        id: 'string-tonic',
        name: 'String Tonic',
        kind: 'consumable',
        charges: '1',
        grantedAbilityIds: []
      }
    ];
    expect(service.importHero(JSON.stringify(importedHero)).ok).toBeTrue();
    const historyLength = service.hero().history.length;
    const backpackBeforeUse = service.hero().backpack;

    expect(service.consumeBackpackItem('negative-tonic')).toBeFalse();
    expect(service.consumeBackpackItem('fractional-tonic')).toBeFalse();
    expect(service.consumeBackpackItem('string-tonic')).toBeFalse();
    expect(service.hero().backpack).toEqual(backpackBeforeUse);
    expect(service.hero().history.length).toBe(historyLength);
  });

  it('creates a named manual save from the current hero', () => {
    service.setGold(22);

    const result = service.createManualSave('  Before the gate  ');

    expect(result.ok).toBeTrue();
    if (!result.ok) {
      fail(result.message);
      return;
    }

    expect(result.save.name).toBe('Before the gate');
    expect(result.save.hero.gold).toBe(22);
    expect(service.manualSaves().length).toBe(1);
    expect(service.manualSaveSlotsRemaining()).toBe(4);
  });

  it('keeps stash contents in manual saves and restores them when loaded', () => {
    const item = addFlaskOfHealing();
    expect(service.stashBackpackItem(item.id).ok).toBeTrue();

    const saveResult = service.createManualSave('With safe house item');
    if (!saveResult.ok) {
      fail(saveResult.message);
      return;
    }

    expect(saveResult.save.hero.stash[0]?.item.name).toBe(item.name);

    const entry = service.hero().stash[0];
    if (!entry) {
      fail('Expected a stashed item.');
      return;
    }

    expect(service.deleteStashItem(entry.id).ok).toBeTrue();
    expect(service.hero().stash).toEqual([]);

    const loadResult = service.loadManualSave(saveResult.save.id);

    expect(loadResult.ok).toBeTrue();
    expect(service.hero().stash[0]?.item.name).toBe(item.name);
    expect(service.hero().backpack.some((candidate) => candidate.id === item.id)).toBeFalse();
  });

  it('keeps backpack item abilities in manual saves and restores them when loaded', () => {
    expect(
      service.addBackpackItem({
        name: 'Field Manual',
        kind: 'misc',
        grantedAbilityIds: ['heal', 'focus']
      })
    ).toBeTrue();

    const saveResult = service.createManualSave('With backpack abilities');
    if (!saveResult.ok) {
      fail(saveResult.message);
      return;
    }

    expect(saveResult.save.hero.backpack[0]?.grantedAbilityIds).toEqual(['heal', 'focus']);

    const item = service.hero().backpack[0];
    if (!item) {
      fail('Expected Field Manual to be in the backpack.');
      return;
    }
    expect(service.removeBackpackItem(item.id)).toBeTrue();
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('heal');

    const loadResult = service.loadManualSave(saveResult.save.id);

    expect(loadResult.ok).toBeTrue();
    expect(service.hero().backpack[0]).toEqual(
      jasmine.objectContaining({
        name: 'Field Manual',
        grantedAbilityIds: ['heal', 'focus']
      })
    );
    expect(service.activeAbilities().map((ability) => ability.id)).toEqual(
      jasmine.arrayContaining(['heal', 'focus'])
    );
  });

  it('keeps code words and notes in manual saves and restores them when loaded', () => {
    expect(service.addCodeWord('Citadel')).toBeTrue();
    expect(service.updateHeroNotes('Ask the archivist about the sealed gate.')).toBeTrue();
    expect(service.addHeroAbility('prophecy')).toBeTrue();
    expect(service.setCareer({ name: 'Archivist', abilityIds: ['focus'] })).toBeTrue();

    const saveResult = service.createManualSave('With story state');
    if (!saveResult.ok) {
      fail(saveResult.message);
      return;
    }

    expect(saveResult.save.hero.codeWords).toEqual(['Citadel']);
    expect(saveResult.save.hero.notes).toBe('Ask the archivist about the sealed gate.');
    expect(saveResult.save.hero.career).toEqual({ name: 'Archivist', abilityIds: ['focus'] });

    expect(service.removeCodeWord('citadel')).toBeTrue();
    expect(service.updateHeroNotes('Changed notes')).toBeTrue();
    expect(service.clearCareer()).toBeTrue();

    const loadResult = service.loadManualSave(saveResult.save.id);

    expect(loadResult.ok).toBeTrue();
    expect(service.hero().codeWords).toEqual(['Citadel']);
    expect(service.hero().notes).toBe('Ask the archivist about the sealed gate.');
    expect(service.hero().abilities.heroAbilityIds).toEqual(['prophecy']);
    expect(service.hero().career).toEqual({ name: 'Archivist', abilityIds: ['focus'] });
  });

  it('rejects empty manual save names', () => {
    const result = service.createManualSave('   ');

    expect(result.ok).toBeFalse();
    expect(service.manualSaves()).toEqual([]);
  });

  it('enforces five unique manual saves', () => {
    for (let index = 1; index <= service.maxManualSaves; index += 1) {
      expect(service.createManualSave(`Checkpoint ${index}`).ok).toBeTrue();
    }

    const result = service.createManualSave('Checkpoint 6');

    expect(result.ok).toBeFalse();
    expect(service.manualSaves().length).toBe(5);
    expect(service.manualSaveSlotsRemaining()).toBe(0);
  });

  it('overwrites duplicate manual save names case-insensitively', () => {
    service.setGold(17);
    const firstResult = service.createManualSave('Camp');

    if (!firstResult.ok) {
      fail(firstResult.message);
      return;
    }

    service.setGold(27);
    const secondResult = service.createManualSave(' camp ');

    expect(secondResult.ok).toBeTrue();
    if (!secondResult.ok) {
      fail(secondResult.message);
      return;
    }

    expect(secondResult.overwritten).toBeTrue();
    expect(secondResult.save.id).toBe(firstResult.save.id);
    expect(secondResult.save.createdAt).toBe(firstResult.save.createdAt);
    expect(secondResult.save.name).toBe('camp');
    expect(secondResult.save.hero.gold).toBe(27);
    expect(service.manualSaves().length).toBe(1);
  });

  it('loads a manual save and replaces the current hero without adding history', () => {
    service.setGold(17);
    const saveResult = service.createManualSave('Before spending');

    if (!saveResult.ok) {
      fail(saveResult.message);
      return;
    }

    service.setGold(7);
    expect(service.hero().gold).toBe(7);

    const result = service.loadManualSave(saveResult.save.id);

    expect(result.ok).toBeTrue();
    expect(service.hero().gold).toBe(17);
    expect(service.hero().history).toEqual(saveResult.save.hero.history);
  });

  it('deletes a manual save without changing the current hero', () => {
    const saveResult = service.createManualSave('Safe camp');

    if (!saveResult.ok) {
      fail(saveResult.message);
      return;
    }

    service.setGold(22);
    const result = service.deleteManualSave(saveResult.save.id);

    expect(result.ok).toBeTrue();
    expect(service.manualSaves()).toEqual([]);
    expect(service.hero().gold).toBe(22);
  });

  it('keeps manual saves when importing or resetting the current hero', () => {
    service.setGold(20);
    const saveResult = service.createManualSave('Before import');

    if (!saveResult.ok) {
      fail(saveResult.message);
      return;
    }

    const exported = service.exportHero();
    service.setGold(30);

    expect(service.importHero(exported).ok).toBeTrue();
    service.resetHero();

    expect(service.manualSaves().map((save) => save.name)).toEqual(['Before import']);
    expect(service.manualSaves()[0]?.hero.gold).toBe(20);
  });

  it('falls back to no manual saves when stored manual save JSON is invalid', () => {
    TestBed.resetTestingModule();
    localStorage.setItem(manualSavesStorageKey, '{not-json');
    TestBed.configureTestingModule({
      providers: [HeroStoreService]
    });

    const freshService = TestBed.inject(HeroStoreService);

    expect(freshService.manualSaves()).toEqual([]);
  });

  it('exports and imports hero JSON', () => {
    service.updatePath('rogue');
    service.setGold(37);
    service.addCodeWord('Harbinger');
    service.updateHeroNotes('Keep the silver key hidden.');
    service.addHeroAbility('prophecy');
    service.setCareer({ name: 'Night Blade', abilityIds: ['backstab', 'feint'] });
    const exported = service.exportHero();

    service.updatePath('traveller');
    service.setGold(0);
    service.removeCodeWord('harbinger');
    service.updateHeroNotes('');
    service.clearCareer();
    const result = service.importHero(exported);

    expect(result.ok).toBeTrue();
    expect(service.hero().path).toBe('rogue');
    expect(service.hero().gold).toBe(37);
    expect(service.hero().codeWords).toEqual(['Harbinger']);
    expect(service.hero().notes).toBe('Keep the silver key hidden.');
    expect(service.hero().abilities.heroAbilityIds).toEqual(['prophecy']);
    expect(service.hero().career).toEqual({
      name: 'Night Blade',
      abilityIds: ['backstab', 'feint']
    });
    expect(service.currentCareerAbilities().map((ability) => ability.id)).toEqual([
      'backstab',
      'feint'
    ]);
  });

  it('exports and imports stash contents with the current hero state', () => {
    equipIronSword();

    expect(service.stashEquipmentItem('main-hand').ok).toBeTrue();
    const exported = service.exportHero();

    service.resetHero();

    expect(service.hero().stash).toEqual([]);

    const result = service.importHero(exported);

    expect(result.ok).toBeTrue();
    expect(service.hero().stash.length).toBe(1);
    expect(service.hero().stash[0]).toEqual(
      jasmine.objectContaining({
        itemType: 'equipment',
        item: jasmine.objectContaining({ name: 'Iron Sword' })
      })
    );
    expect(service.hero().equipment.slots['main-hand']).toBeNull();
  });

  it('exports and imports backpack item abilities with the current hero state', () => {
    expect(
      service.addBackpackItem({
        name: 'Field Manual',
        kind: 'misc',
        grantedAbilityIds: ['heal', 'focus']
      })
    ).toBeTrue();
    const exported = service.exportHero();

    service.resetHero();
    expect(service.hero().backpack).toEqual([]);
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('heal');

    const result = service.importHero(exported);

    expect(result.ok).toBeTrue();
    expect(service.hero().backpack[0]).toEqual(
      jasmine.objectContaining({
        name: 'Field Manual',
        grantedAbilityIds: ['heal', 'focus']
      })
    );
    expect(service.activeAbilities().map((ability) => ability.id)).toEqual(
      jasmine.arrayContaining(['heal', 'focus'])
    );
  });

  it('imports older hero JSON without stash data as an empty safe house', () => {
    const legacyHero = JSON.parse(service.exportHero()) as Record<string, unknown>;
    delete legacyHero['stash'];
    delete legacyHero['codeWords'];
    delete legacyHero['notes'];

    const result = service.importHero(JSON.stringify(legacyHero));

    expect(result.ok).toBeTrue();
    expect(service.hero().stash).toEqual([]);
    expect(service.hero().codeWords).toEqual([]);
    expect(service.hero().notes).toBe('');
  });

  it('normalizes missing, duplicate, and invalid imported hero abilities', () => {
    const heroPayload = JSON.parse(service.exportHero()) as Record<string, unknown>;
    const abilities = heroPayload['abilities'] as Record<string, unknown>;

    delete abilities['heroAbilityIds'];
    expect(service.importHero(JSON.stringify(heroPayload)).ok).toBeTrue();
    expect(service.hero().abilities.heroAbilityIds).toEqual([]);

    abilities['heroAbilityIds'] = ['prophecy', 'prophecy', 'missing-ability', 7, ''];
    expect(service.importHero(JSON.stringify(heroPayload)).ok).toBeTrue();
    expect(service.hero().abilities.heroAbilityIds).toEqual(['prophecy']);
  });

  it('normalizes non-array imported hero abilities to an empty list', () => {
    const heroPayload = JSON.parse(service.exportHero()) as Record<string, unknown>;
    const abilities = heroPayload['abilities'] as Record<string, unknown>;

    for (const malformedValue of ['prophecy', 42, { id: 'prophecy' }]) {
      abilities['heroAbilityIds'] = malformedValue;

      const result = service.importHero(JSON.stringify(heroPayload));

      expect(result.ok).toBeTrue();
      expect(service.hero().abilities.heroAbilityIds).toEqual([]);
    }
  });

  it('defaults older imported backpack items without abilities to an empty ability list', () => {
    const legacyHero = JSON.parse(service.exportHero()) as Record<string, unknown>;
    legacyHero['backpack'] = [
      {
        id: 'legacy-flask',
        name: 'Legacy Flask',
        kind: 'consumable',
        charges: 1
      },
      {
        id: 'legacy-map',
        name: 'Legacy Map',
        kind: 'quest',
        charges: 7
      }
    ];
    legacyHero['stash'] = [
      {
        id: 'stash-legacy-flask',
        itemType: 'backpack',
        storedAt: '2026-06-02T00:00:00.000Z',
        item: {
          id: 'stashed-legacy-flask',
          name: 'Stashed Legacy Flask',
          kind: 'consumable',
          charges: 1
        }
      },
      {
        id: 'stash-legacy-map',
        itemType: 'backpack',
        storedAt: '2026-06-02T00:00:00.000Z',
        item: {
          id: 'stashed-legacy-map',
          name: 'Stashed Legacy Map',
          kind: 'quest',
          charges: 3
        }
      }
    ];

    const result = service.importHero(JSON.stringify(legacyHero));

    expect(result.ok).toBeTrue();
    expect(service.hero().backpack[0]?.grantedAbilityIds).toEqual([]);
    expect(service.hero().backpack[1]).toEqual(
      jasmine.objectContaining({
        name: 'Legacy Map',
        kind: 'quest',
        grantedAbilityIds: []
      })
    );
    expect(service.hero().backpack[1]?.charges).toBeUndefined();
    expect(service.hero().stash[0]?.item).toEqual(
      jasmine.objectContaining({ name: 'Stashed Legacy Flask', grantedAbilityIds: [] })
    );
    const stashedLegacyMap = service.hero().stash[1];
    expect(stashedLegacyMap).toEqual(
      jasmine.objectContaining({
        itemType: 'backpack',
        item: jasmine.objectContaining({
          name: 'Stashed Legacy Map',
          kind: 'quest',
          grantedAbilityIds: []
        })
      })
    );
    if (!stashedLegacyMap || stashedLegacyMap.itemType !== 'backpack') {
      fail('Expected the second stash entry to be a backpack item.');
      return;
    }
    expect(stashedLegacyMap.item.charges).toBeUndefined();
  });

  it('filters malformed imported backpack ability ids to strings', () => {
    const heroPayload = JSON.parse(service.exportHero()) as Record<string, unknown>;
    heroPayload['backpack'] = [
      {
        id: 'imported-manual',
        name: 'Imported Manual',
        kind: 'misc',
        grantedAbilityIds: ['heal', 7, '', 'focus', 'heal', false, { id: 'bleed' }]
      }
    ];
    heroPayload['stash'] = [
      {
        id: 'stash-imported-manual',
        itemType: 'backpack',
        storedAt: '2026-06-02T00:00:00.000Z',
        item: {
          id: 'stashed-imported-manual',
          name: 'Stashed Imported Manual',
          kind: 'misc',
          grantedAbilityIds: ['bleed', null, 'bleed', 42]
        }
      }
    ];

    const result = service.importHero(JSON.stringify(heroPayload));

    expect(result.ok).toBeTrue();
    expect(service.hero().backpack[0]?.grantedAbilityIds).toEqual(['heal', 'focus']);
    expect(service.hero().abilities.itemAbilityIds).toEqual(['heal', 'focus']);

    const stashedEntry = service.hero().stash[0];
    if (!stashedEntry || stashedEntry.itemType !== 'backpack') {
      fail('Expected the imported stash entry to be a backpack item.');
      return;
    }

    expect(stashedEntry.item.grantedAbilityIds).toEqual(['bleed']);
  });

  it('normalizes malformed imported code words and invalid notes', () => {
    const heroPayload = JSON.parse(service.exportHero()) as Record<string, unknown>;
    heroPayload['codeWords'] = ['  Dragon  ', 'dragon', '', '   ', 42, null, 'Citadel'];
    heroPayload['notes'] = 123;

    const result = service.importHero(JSON.stringify(heroPayload));

    expect(result.ok).toBeTrue();
    expect(service.hero().codeWords).toEqual(['Dragon', 'Citadel']);
    expect(service.hero().notes).toBe('');
  });

  it('normalizes malformed imported career data', () => {
    const heroPayload = JSON.parse(service.exportHero()) as Record<string, unknown>;
    heroPayload['career'] = {
      name: '  Mystic Scout  ',
      abilityIds: ['heal', 'missing-ability', 'heal', 'focus', 'bleed']
    };

    const result = service.importHero(JSON.stringify(heroPayload));

    expect(result.ok).toBeTrue();
    expect(service.hero().career).toEqual({
      name: 'Mystic Scout',
      abilityIds: ['heal', 'focus']
    });
    expect(service.hero().abilities.careerAbilityIds).toEqual(['heal', 'focus']);
  });

  it('ignores unknown equipment slot keys when importing hero JSON', () => {
    const heroPayload = JSON.parse(service.exportHero()) as Record<string, unknown>;
    heroPayload['equipment'] = {
      slots: {
        ...service.hero().equipment.slots,
        feet: {
          id: 'silent-boots',
          name: 'Silent Boots',
          slot: 'boots',
          bonuses: { speed: 1 },
          grantedAbilityIds: []
        },
        boots: {
          id: 'legacy-boots',
          name: 'Legacy Boots',
          slot: 'boots',
          grantedAbilityIds: []
        },
        belt: {
          id: 'legacy-belt',
          name: 'Legacy Belt',
          slot: 'belt',
          grantedAbilityIds: []
        },
        ring: {
          id: 'legacy-ring',
          name: 'Legacy Ring',
          slot: 'ring',
          grantedAbilityIds: []
        }
      }
    };

    const result = service.importHero(JSON.stringify(heroPayload));

    expect(result.ok).toBeTrue();
    expect(service.hero().equipment.slots.feet?.name).toBe('Silent Boots');
    expect(service.hero().equipment.slots.feet?.slot).toBe('feet');
    expect('boots' in service.hero().equipment.slots).toBeFalse();
    expect('belt' in service.hero().equipment.slots).toBeFalse();
    expect('ring' in service.hero().equipment.slots).toBeFalse();
  });

  it('loads older stored hero JSON without stash data as an empty safe house', () => {
    const legacyHero = JSON.parse(service.exportHero()) as Record<string, unknown>;
    delete legacyHero['stash'];
    delete legacyHero['codeWords'];
    delete legacyHero['notes'];

    TestBed.resetTestingModule();
    localStorage.setItem(storageKey, JSON.stringify(legacyHero));
    TestBed.configureTestingModule({
      providers: [HeroStoreService]
    });

    const freshService = TestBed.inject(HeroStoreService);

    expect(freshService.hero().stash).toEqual([]);
    expect(freshService.hero().codeWords).toEqual([]);
    expect(freshService.hero().notes).toBe('');
  });

  it('normalizes malformed stored code words and invalid notes', () => {
    const storedHero = JSON.parse(service.exportHero()) as Record<string, unknown>;
    storedHero['codeWords'] = ['  Harbor  ', 'harbor', false, 'Gate', ''];
    storedHero['notes'] = null;

    TestBed.resetTestingModule();
    localStorage.setItem(storageKey, JSON.stringify(storedHero));
    TestBed.configureTestingModule({
      providers: [HeroStoreService]
    });

    const freshService = TestBed.inject(HeroStoreService);

    expect(freshService.hero().codeWords).toEqual(['Harbor', 'Gate']);
    expect(freshService.hero().notes).toBe('');
  });

  it('normalizes malformed stored hero abilities without discarding the hero', () => {
    const storedHero = JSON.parse(service.exportHero()) as Record<string, unknown>;
    const abilities = storedHero['abilities'] as Record<string, unknown>;
    storedHero['name'] = 'Stored Hero';
    abilities['heroAbilityIds'] = { id: 'prophecy' };

    TestBed.resetTestingModule();
    localStorage.setItem(storageKey, JSON.stringify(storedHero));
    TestBed.configureTestingModule({
      providers: [HeroStoreService]
    });

    const freshService = TestBed.inject(HeroStoreService);

    expect(freshService.hero().name).toBe('Stored Hero');
    expect(freshService.hero().abilities.heroAbilityIds).toEqual([]);
  });

  it('normalizes malformed hero abilities in stored manual saves', () => {
    const storedHero = JSON.parse(service.exportHero()) as Record<string, unknown>;
    const abilities = storedHero['abilities'] as Record<string, unknown>;
    abilities['heroAbilityIds'] = 'prophecy';
    const manualSave = {
      id: 'manual-save-malformed-abilities',
      name: 'Malformed abilities',
      hero: storedHero,
      createdAt: '2026-06-02T00:00:00.000Z',
      updatedAt: '2026-06-02T00:00:00.000Z'
    };

    TestBed.resetTestingModule();
    localStorage.setItem(manualSavesStorageKey, JSON.stringify([manualSave]));
    TestBed.configureTestingModule({
      providers: [HeroStoreService]
    });

    const freshService = TestBed.inject(HeroStoreService);

    expect(freshService.manualSaves()).toHaveSize(1);
    expect(freshService.manualSaves()[0]?.hero.abilities.heroAbilityIds).toEqual([]);
  });

  it('clears hero abilities on reset while preserving them in a manual save', () => {
    expect(service.addHeroAbility('prophecy')).toBeTrue();
    const saveResult = service.createManualSave('Prophecy checkpoint');

    expect(saveResult.ok).toBeTrue();
    service.resetHero();

    expect(service.hero().abilities.heroAbilityIds).toEqual([]);
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('prophecy');
    expect(service.manualSaves()[0]?.hero.abilities.heroAbilityIds).toEqual(['prophecy']);
  });

  it('loads stored hero JSON with career data', () => {
    const storedHero = JSON.parse(service.exportHero()) as Record<string, unknown>;
    storedHero['path'] = 'mage';
    storedHero['career'] = { name: 'Battle Mage', abilityIds: ['focus', 'heal'] };

    TestBed.resetTestingModule();
    localStorage.setItem(storageKey, JSON.stringify(storedHero));
    TestBed.configureTestingModule({
      providers: [HeroStoreService]
    });

    const freshService = TestBed.inject(HeroStoreService);

    expect(freshService.hero().path).toBe('mage');
    expect(freshService.hero().career).toEqual({
      name: 'Battle Mage',
      abilityIds: ['focus', 'heal']
    });
    expect(freshService.currentCareerAbilities().map((ability) => ability.id)).toEqual([
      'focus',
      'heal'
    ]);
  });

  it('normalizes invalid and over-capacity imported stash data', () => {
    const heroPayload = JSON.parse(service.exportHero()) as Record<string, unknown>;
    const ironSword = createIronSword();

    heroPayload['stash'] = [
      {
        id: 'invalid-stash-entry',
        itemType: 'equipment',
        storedAt: '2026-06-02T00:00:00.000Z',
        item: { id: 'broken-item' }
      },
      ...Array.from({ length: 5 }, (_, index) => ({
        id: `stash-${index + 1}`,
        itemType: 'equipment',
        storedAt: `2026-06-02T00:0${index}:00.000Z`,
        item: {
          ...ironSword,
          id: `iron-sword-copy-${index + 1}`,
          name: `Iron Sword Copy ${index + 1}`
        }
      }))
    ];

    const result = service.importHero(JSON.stringify(heroPayload));

    expect(result.ok).toBeTrue();
    expect(service.hero().stash.length).toBe(service.maxStashItems);
    expect(service.hero().stash.map((entry) => entry.id)).toEqual([
      'stash-1',
      'stash-2',
      'stash-3',
      'stash-4'
    ]);
    expect(service.hero().stash.map((entry) => entry.item.name)).toEqual([
      'Iron Sword Copy 1',
      'Iron Sword Copy 2',
      'Iron Sword Copy 3',
      'Iron Sword Copy 4'
    ]);
  });

  it('returns a failure when stashed equipment targets a missing equipment slot', () => {
    const heroPayload = JSON.parse(service.exportHero()) as Record<string, unknown>;
    const ironSword = createIronSword();

    heroPayload['stash'] = [
      {
        id: 'stash-missing-slot',
        itemType: 'equipment',
        storedAt: '2026-06-02T00:00:00.000Z',
        item: {
          ...ironSword,
          slot: 'lost-slot'
        }
      }
    ];

    expect(service.importHero(JSON.stringify(heroPayload)).ok).toBeTrue();

    const result = service.reequipStashItem('stash-missing-slot');

    expect(result).toEqual(
      jasmine.objectContaining({ ok: false, message: 'That equipment slot no longer exists.' })
    );
    expect(service.hero().stash[0]?.id).toBe('stash-missing-slot');
  });

  it('rejects malformed and invalid import payloads', () => {
    expect(service.importHero('{').ok).toBeFalse();
    expect(service.importHero(JSON.stringify({ foo: 'bar' })).ok).toBeFalse();
  });

  function equipIronSword(): void {
    expect(
      service.saveEquippedItem('main-hand', {
        name: 'Iron Sword',
        bonuses: { brawn: 1 },
        grantedAbilityIds: ['bleed']
      })
    ).toBeTrue();
  }

  function createIronSword(overrides: Partial<EquippedItem> = {}): EquippedItem {
    return {
      id: 'iron-sword',
      name: 'Iron Sword',
      slot: 'main-hand',
      bonuses: { brawn: 1 },
      grantedAbilityIds: ['bleed'],
      socketBonuses: [],
      ...overrides
    };
  }

  function addBackpackItem(
    name: string,
    kind: 'consumable' | 'quest' | 'misc' = 'consumable'
  ): string {
    expect(
      service.addBackpackItem({
        name,
        kind,
        charges: kind === 'quest' ? undefined : 1,
        grantedAbilityIds: []
      })
    )
      .withContext(`Expected ${name} to be added to the backpack.`)
      .toBeTrue();

    const item = service.hero().backpack.find((candidate) => candidate.name === name);

    if (!item) {
      fail(`Expected ${name} to be in the backpack.`);
      return '';
    }

    return item.id;
  }

  function addFlaskOfHealing(): NonNullable<ReturnType<typeof findBackpackItem>> {
    addBackpackItem('Flask of Healing');

    const item = findBackpackItem('Flask of Healing');

    if (!item) {
      fail('Expected Flask of Healing to be in the backpack.');
      throw new Error('Expected Flask of Healing to be in the backpack.');
    }

    return item;
  }

  function findBackpackItem(name: string) {
    return service.hero().backpack.find((candidate) => candidate.name === name);
  }

  function importHeroWithEquipmentItem(item: EquippedItem): void {
    const heroPayload = JSON.parse(service.exportHero()) as Record<string, unknown>;

    heroPayload['equipment'] = {
      slots: {
        ...service.hero().equipment.slots,
        [item.slot]: item
      }
    };

    expect(service.importHero(JSON.stringify(heroPayload)).ok).toBeTrue();
  }

  function createSwiftRune(): ItemBonus {
    return {
      id: 'test-swift-rune',
      kind: 'rune',
      name: 'Rune of Swiftness',
      attributeBonuses: { speed: 1 }
    };
  }

  function createEmberDye(): ItemBonus {
    return {
      id: 'test-ember-dye',
      kind: 'dye',
      name: 'Ember Dye',
      grantedAbilityIds: ['fire-aura']
    };
  }

  function createBloodMark(): ItemBonus {
    return {
      id: 'test-blood-mark',
      kind: 'special',
      name: 'Blood Mark',
      attributeBonuses: { brawn: 1 },
      grantedAbilityIds: ['leech']
    };
  }
});
