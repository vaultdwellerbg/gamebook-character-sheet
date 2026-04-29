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
    expect(service.currentCareerAbilities().map((ability) => ability.id)).toEqual(['charge', 'parry']);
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

  it('tracks the active origin of equipped and career abilities', () => {
    service.updatePath('mage');
    service.updateCareer('battle-mage');
    service.attachSocketBonus('main-hand', 'ember-dye');

    const healEntry = service.activeAbilityEntries().find((entry) => entry.ability.id === 'heal');
    const bleedEntry = service.activeAbilityEntries().find((entry) => entry.ability.id === 'bleed');
    const fireAuraEntry = service.activeAbilityEntries().find((entry) => entry.ability.id === 'fire-aura');

    expect(healEntry?.origins).toEqual([
      jasmine.objectContaining({ kind: 'career', sourceId: 'battle-mage', sourceName: 'Battle Mage' })
    ]);
    expect(bleedEntry?.origins).toEqual([
      jasmine.objectContaining({ kind: 'item', sourceId: 'iron-sword', sourceName: 'Iron Sword', slot: 'main-hand' })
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
