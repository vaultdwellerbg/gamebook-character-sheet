import { TestBed } from '@angular/core/testing';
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

  it('starts with traveller defaults', () => {
    expect(service.hero().path).toBe('traveller');
    expect(service.hero().attributes.health.current).toBe(30);
    expect(service.availableCareers()).toEqual([]);
  });

  it('exposes path-specific careers and career abilities', () => {
    service.updatePath('warrior');

    expect(service.availableCareers().map((career) => career.id)).toContain('shield-knight');

    service.updateCareer('shield-knight');

    expect(service.hero().careerId).toBe('shield-knight');
    expect(service.currentCareerAbilities().map((ability) => ability.id)).toEqual([
      'charge',
      'parry'
    ]);
  });

  it('clears incompatible career when path changes', () => {
    service.updatePath('warrior');
    service.updateCareer('shield-knight');

    service.updatePath('mage');

    expect(service.hero().careerId).toBeUndefined();
    expect(service.currentCareerAbilities()).toEqual([]);
  });

  it('clamps health and direct gold values', () => {
    service.adjustHealth(999);
    expect(service.hero().attributes.health.current).toBe(30);

    service.adjustHealth(-999);
    expect(service.hero().attributes.health.current).toBe(0);

    expect(service.setGold(-999)).toBeTrue();
    expect(service.hero().gold).toBe(0);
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

  it('floors negative direct gold values and rejects invalid direct gold values', () => {
    expect(service.setGold(-5)).toBeTrue();
    expect(service.hero().gold).toBe(0);
    expect(service.hero().history[0]?.message).toBe('Gold set to 0.');

    const historyCount = service.hero().history.length;

    expect(service.setGold(Number.NaN)).toBeFalse();
    expect(service.hero().gold).toBe(0);
    expect(service.hero().history.length).toBe(historyCount);
  });

  it('includes starter item abilities in active abilities', () => {
    const activeIds = service.activeAbilities().map((ability) => ability.id);
    expect(activeIds).toContain('bleed');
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

  it('tracks the active origin of equipped and career abilities', () => {
    service.updatePath('mage');
    service.updateCareer('battle-mage');
    service.attachSocketBonus('main-hand', 'ember-dye');

    const healEntry = service.activeAbilityEntries().find((entry) => entry.ability.id === 'heal');
    const bleedEntry = service.activeAbilityEntries().find((entry) => entry.ability.id === 'bleed');
    const fireAuraEntry = service
      .activeAbilityEntries()
      .find((entry) => entry.ability.id === 'fire-aura');

    expect(healEntry?.origins).toEqual([
      jasmine.objectContaining({
        kind: 'career',
        sourceId: 'battle-mage',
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
        sourceId: 'ember-dye',
        sourceName: 'Ember Dye',
        slot: 'main-hand',
        parentItemName: 'Iron Sword'
      })
    ]);
  });

  it('applies socket bonus attributes and granted abilities', () => {
    service.attachSocketBonus('main-hand', 'swift-rune');
    service.attachSocketBonus('main-hand', 'ember-dye');

    expect(service.attributeBonusTotals().speed).toBe(1);
    expect(service.attributeBonusTotals().brawn).toBe(1);
    expect(service.totalAttributes().speed).toBe(1);
    expect(service.activeAbilities().map((ability) => ability.id)).toContain('fire-aura');
  });

  it('keeps total attributes at the bonus floor when the base attribute is zero', () => {
    expect(service.hero().attributes.brawn).toBe(0);
    expect(service.attributeBonusTotals().brawn).toBe(1);
    expect(service.totalAttributes().brawn).toBe(1);
  });

  it('decrements base attributes without dropping totals below item bonuses', () => {
    service.attachSocketBonus('main-hand', 'swift-rune');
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

  it('enforces the three socket bonus limit per item', () => {
    service.attachSocketBonus('main-hand', 'swift-rune');
    service.attachSocketBonus('main-hand', 'bulwark-glyph');
    service.attachSocketBonus('main-hand', 'ember-dye');
    service.attachSocketBonus('main-hand', 'blood-mark');

    const socketBonuses = service.hero().equipment.slots['main-hand']?.socketBonuses ?? [];
    expect(socketBonuses.length).toBe(3);
    expect(socketBonuses.map((bonus) => bonus.id)).not.toContain('blood-mark');
  });

  it('removes socket bonus effects cleanly', () => {
    service.attachSocketBonus('main-hand', 'blood-mark');
    service.removeSocketBonus('main-hand', 'blood-mark');

    expect(service.totalAttributes().brawn).toBe(1);
    expect(service.activeAbilities().map((ability) => ability.id)).not.toContain('leech');
  });

  it('adds and removes backpack items while respecting the five-slot limit', () => {
    expect(
      service.addBackpackItem({ name: 'Smoke Bomb', kind: 'consumable', charges: 1 })
    ).toBeTrue();
    expect(service.addBackpackItem({ name: 'Lockpick Case', kind: 'misc', charges: 3 })).toBeTrue();
    expect(
      service.addBackpackItem({ name: 'Reserve Flask', kind: 'consumable', charges: 1 })
    ).toBeTrue();
    expect(service.hero().backpack.length).toBe(5);
    expect(service.backpackSlotsRemaining()).toBe(0);
    expect(service.addBackpackItem({ name: 'Map Fragment', kind: 'quest' })).toBeFalse();

    const smokeBomb = service.hero().backpack.find((item) => item.name === 'Smoke Bomb');
    if (!smokeBomb) {
      fail('Expected Smoke Bomb to be in the backpack.');
      return;
    }

    service.removeBackpackItem(smokeBomb.id);

    expect(service.hero().backpack.length).toBe(4);
    expect(service.backpackSlotsRemaining()).toBe(1);
  });

  it('updates backpack item uses and notes in place', () => {
    const existingItem = service.hero().backpack.find((item) => item.name === 'Flask of Healing');
    if (!existingItem) {
      fail('Expected Flask of Healing to be in the backpack.');
      return;
    }

    const existingItemId = existingItem.id;
    const result = service.updateBackpackItem(existingItemId, {
      name: 'Flask of Healing',
      kind: 'consumable',
      charges: 0,
      notes: 'Spent during the last fight.'
    });

    expect(result).toBeTrue();
    expect(service.hero().backpack.find((item) => item.id === existingItemId)?.charges).toBe(0);
    expect(service.hero().backpack.find((item) => item.id === existingItemId)?.notes).toBe(
      'Spent during the last fight.'
    );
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
    const exported = service.exportHero();

    service.updatePath('traveller');
    service.setGold(0);
    const result = service.importHero(exported);

    expect(result.ok).toBeTrue();
    expect(service.hero().path).toBe('rogue');
    expect(service.hero().gold).toBe(37);
  });

  it('rejects malformed and invalid import payloads', () => {
    expect(service.importHero('{').ok).toBeFalse();
    expect(service.importHero(JSON.stringify({ foo: 'bar' })).ok).toBeFalse();
  });
});
