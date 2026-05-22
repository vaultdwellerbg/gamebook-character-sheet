import { TestBed } from '@angular/core/testing';
import { HeroStoreService } from './hero-store.service';

describe('HeroStoreService', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let service: HeroStoreService;

  beforeEach(() => {
    localStorage.removeItem(storageKey);
    TestBed.configureTestingModule({
      providers: [HeroStoreService]
    });
    service = TestBed.inject(HeroStoreService);
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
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

  it('clamps health and gold values', () => {
    service.adjustHealth(999);
    expect(service.hero().attributes.health.current).toBe(30);

    service.adjustHealth(-999);
    expect(service.hero().attributes.health.current).toBe(0);

    service.adjustGold(-999);
    expect(service.hero().gold).toBe(0);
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

    expect(service.totalAttributes().speed).toBe(1);
    expect(service.activeAbilities().map((ability) => ability.id)).toContain('fire-aura');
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
    expect(smokeBomb).toBeDefined();

    service.removeBackpackItem(smokeBomb!.id);

    expect(service.hero().backpack.length).toBe(4);
    expect(service.backpackSlotsRemaining()).toBe(1);
  });

  it('updates backpack item uses and notes in place', () => {
    const existingItem = service.hero().backpack.find((item) => item.name === 'Flask of Healing');
    expect(existingItem).toBeDefined();

    const result = service.updateBackpackItem(existingItem!.id, {
      name: 'Flask of Healing',
      kind: 'consumable',
      charges: 0,
      notes: 'Spent during the last fight.'
    });

    expect(result).toBeTrue();
    expect(service.hero().backpack.find((item) => item.id === existingItem!.id)?.charges).toBe(0);
    expect(service.hero().backpack.find((item) => item.id === existingItem!.id)?.notes).toBe(
      'Spent during the last fight.'
    );
  });

  it('exports and imports hero JSON', () => {
    service.updatePath('rogue');
    service.adjustGold(25);
    const exported = service.exportHero();

    service.updatePath('traveller');
    service.adjustGold(-1000);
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
