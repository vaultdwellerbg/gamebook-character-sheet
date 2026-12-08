import { TestBed } from '@angular/core/testing';
import { CombatRollInput } from '../models/combat.models';
import {
  createOriginCombatAbilityInstanceId,
  createSharedCombatAbilityInstanceId
} from '../utils/combat-ability-checklist';
import { CombatTrackerService } from './combat-tracker.service';
import { HeroStoreService } from './hero-store.service';

describe('CombatTrackerService', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  const manualSavesStorageKey = 'gamebook-character-sheet.manual-saves';
  let combat: CombatTrackerService;
  let heroStore: HeroStoreService;

  beforeEach(() => {
    localStorage.removeItem(storageKey);
    localStorage.removeItem(manualSavesStorageKey);
    TestBed.configureTestingModule({
      providers: [CombatTrackerService, HeroStoreService]
    });
    combat = TestBed.inject(CombatTrackerService);
    heroStore = TestBed.inject(HeroStoreService);
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
    localStorage.removeItem(manualSavesStorageKey);
  });

  function startBasicCombat(): void {
    combat.startCombat({
      name: 'Bandit',
      health: 10,
      speed: 0,
      brawn: 0,
      magic: 0,
      armour: 0,
      customRules: ''
    });
  }

  function equipItem(slot: string, name: string, grantedAbilityIds: string[]): void {
    expect(heroStore.saveEquippedItem(slot, { name, grantedAbilityIds })).toBeTrue();
  }

  function originAbilityInstanceId(abilityId: string, sourceName: string): string {
    const origin = heroStore
      .activeAbilityEntries()
      .find((entry) => entry.ability.id === abilityId)
      ?.origins.find((candidate) => candidate.sourceName === sourceName);

    if (!origin) {
      throw new Error(`Expected ${abilityId} from ${sourceName} to be active.`);
    }

    return createOriginCombatAbilityInstanceId(abilityId, origin);
  }

  it('starts combat with normalized opponent data and custom rules', () => {
    expect(
      combat.startCombat({
        name: '  Cave Imp  ',
        health: 8.9,
        speed: 2,
        brawn: 1,
        magic: Number.NaN,
        armour: -1,
        customRules: 'If the imp rolls a 1, the hero loses 1 health.'
      })
    ).toBeTrue();

    expect(combat.state().status).toBe('active');
    expect(combat.state().opponent).toEqual(
      jasmine.objectContaining({
        name: 'Cave Imp',
        health: { current: 8, max: 8 },
        attributes: { speed: 2, brawn: 1, magic: 0, armour: 0 }
      })
    );
    expect(combat.state().customRules).toBe('If the imp rolls a 1, the hero loses 1 health.');
  });

  it('rejects starting combat when the hero is defeated', () => {
    heroStore.adjustCombatHealth(-30);

    expect(
      combat.startCombat({
        name: 'Cave Imp',
        health: 8,
        speed: 1,
        brawn: 1,
        magic: 0,
        armour: 0,
        customRules: ''
      })
    ).toBeFalse();

    expect(combat.state().status).toBe('idle');
    expect(combat.state().opponent).toBeNull();
  });

  it('rejects invalid opponents and does not replace an active combat', () => {
    expect(
      combat.startCombat({
        name: 'Fallen Scout',
        health: 0,
        speed: 1,
        brawn: 1,
        magic: 0,
        armour: 0,
        customRules: ''
      })
    ).toBeFalse();
    expect(
      combat.startCombat({
        name: 'Broken Scout',
        health: -1,
        speed: 1,
        brawn: 1,
        magic: 0,
        armour: 0,
        customRules: ''
      })
    ).toBeFalse();
    expect(
      combat.startCombat({
        name: 'Unknown Scout',
        health: Number.NaN,
        speed: 1,
        brawn: 1,
        magic: 0,
        armour: 0,
        customRules: ''
      })
    ).toBeFalse();
    expect(
      combat.startCombat({
        name: 'Infinite Scout',
        health: Number.POSITIVE_INFINITY,
        speed: 1,
        brawn: 1,
        magic: 0,
        armour: 0,
        customRules: ''
      })
    ).toBeFalse();

    startBasicCombat();
    const opponentBeforeReplacement = combat.state().opponent;

    expect(
      combat.startCombat({
        name: 'Replacement opponent',
        health: 10,
        speed: 3,
        brawn: 3,
        magic: 3,
        armour: 3,
        customRules: 'Replacement rule'
      })
    ).toBeFalse();
    expect(combat.state().opponent).toEqual(opponentBeforeReplacement);
    expect(combat.state().customRules).toBe('');
  });

  it('applies temporary modifiers to hero and opponent effective attributes', () => {
    combat.startCombat({
      name: 'Bandit',
      health: 10,
      speed: 1,
      brawn: 1,
      magic: 0,
      armour: 1,
      customRules: ''
    });

    expect(combat.setTemporaryModifier('hero', 'speed', 2)).toBeTrue();
    expect(combat.adjustTemporaryModifier('opponent', 'armour', -3)).toBeTrue();

    expect(combat.heroEffectiveAttributes().speed).toBe(2);
    expect(combat.opponentEffectiveAttributes().armour).toBe(0);
  });

  it('does not resolve a round without explicit speed dice', () => {
    combat.startCombat({
      name: 'Bandit',
      health: 10,
      speed: 0,
      brawn: 1,
      magic: 0,
      armour: 1,
      customRules: ''
    });

    expect(combat.rollRound()).toBeNull();

    expect(combat.state().round).toBe(1);
    expect(combat.state().log.length).toBe(0);
    expect(combat.state().opponent?.health.current).toBe(10);
    expect(heroStore.hero().attributes.health.current).toBe(30);
  });

  it('rejects invalid explicit dice without changing combat state', () => {
    combat.startCombat({
      name: 'Bandit',
      health: 10,
      speed: 0,
      brawn: 1,
      magic: 0,
      armour: 1,
      customRules: ''
    });

    expect(
      combat.rollRound({
        heroSpeedDice: [0, 6],
        opponentSpeedDice: [1, 1],
        damageDie: 4
      })
    ).toBeNull();
    expect(
      combat.rollRound({
        heroSpeedDice: [6, 6],
        opponentSpeedDice: [1, 1],
        damageDie: 7
      })
    ).toBeNull();

    expect(combat.state().round).toBe(1);
    expect(combat.state().log.length).toBe(0);
    expect(combat.state().opponent?.health.current).toBe(10);
    expect(heroStore.hero().attributes.health.current).toBe(30);
  });

  it('rejects speed and damage dice outside 1-6', () => {
    combat.startCombat({
      name: 'Bandit',
      health: 50,
      speed: 0,
      brawn: 0,
      magic: 0,
      armour: 0,
      customRules: ''
    });

    // Each input would resolve a decisive round if its out-of-range die were accepted.
    const outOfRangeInputs: CombatRollInput[] = [
      { heroSpeedDice: [7, 1], opponentSpeedDice: [1, 1], damageDie: 4 },
      { heroSpeedDice: [1, 1], opponentSpeedDice: [1, 7], damageDie: 4 },
      { heroSpeedDice: [-1, 6], opponentSpeedDice: [1, 1], damageDie: 4 },
      { heroSpeedDice: [1, 1], opponentSpeedDice: [6, -1], damageDie: 4 },
      { heroSpeedDice: [6, 6], opponentSpeedDice: [1, 1], damageDie: -1 }
    ];

    for (const input of outOfRangeInputs) {
      expect(combat.rollRound(input)).withContext(JSON.stringify(input)).toBeNull();
    }

    expect(combat.state().round).toBe(1);
    expect(combat.state().log.length).toBe(0);
    expect(combat.state().opponent?.health.current).toBe(50);
    expect(heroStore.hero().attributes.health.current).toBe(30);
  });

  it('requires a damage die only when speed dice produce a winner', () => {
    combat.startCombat({
      name: 'Bandit',
      health: 10,
      speed: 0,
      brawn: 1,
      magic: 0,
      armour: 1,
      customRules: ''
    });

    expect(
      combat.rollRound({
        heroSpeedDice: [6, 6],
        opponentSpeedDice: [1, 1]
      })
    ).toBeNull();

    const standOff = combat.rollRound({
      heroSpeedDice: [3, 3],
      opponentSpeedDice: [3, 3]
    });

    expect(standOff?.outcome).toBe('stand-off');
  });

  it('resolves a hero-winning round and advances when the opponent survives', () => {
    combat.startCombat({
      name: 'Bandit',
      health: 10,
      speed: 0,
      brawn: 1,
      magic: 0,
      armour: 1,
      customRules: ''
    });
    heroStore.adjustAttribute('brawn', 3);

    const result = combat.rollRound({
      heroSpeedDice: [6, 6],
      opponentSpeedDice: [1, 1],
      damageDie: 4
    });

    expect(result).toEqual(
      jasmine.objectContaining({
        outcome: 'hero-wins',
        damageScore: 7,
        damageAfterArmour: 6
      })
    );
    expect(combat.state().opponent?.health.current).toBe(4);
    expect(combat.state().round).toBe(2);
    expect(combat.state().status).toBe('active');
  });

  it('resolves an opponent-winning round and applies damage to live hero health', () => {
    combat.startCombat({
      name: 'Ogre',
      health: 10,
      speed: 4,
      brawn: 5,
      magic: 0,
      armour: 0,
      customRules: ''
    });

    const result = combat.rollRound({
      heroSpeedDice: [1, 1],
      opponentSpeedDice: [6, 6],
      damageDie: 3
    });

    expect(result?.outcome).toBe('opponent-wins');
    expect(result?.damageAfterArmour).toBe(8);
    expect(heroStore.hero().attributes.health.current).toBe(22);
  });

  it('uses opponent magic for damage and applies hero armour on an opponent win', () => {
    heroStore.adjustAttribute('armour', 6);
    combat.startCombat({
      name: 'Arcane Ogre',
      health: 10,
      speed: 4,
      brawn: 1,
      magic: 5,
      armour: 0,
      customRules: ''
    });

    const result = combat.rollRound({
      heroSpeedDice: [1, 1],
      opponentSpeedDice: [6, 6],
      damageDie: 3
    });

    expect(result).toEqual(
      jasmine.objectContaining({
        outcome: 'opponent-wins',
        damageScore: 8,
        damageAfterArmour: 2
      })
    );
    expect(heroStore.hero().attributes.health.current).toBe(28);
  });

  it('resolves a lethal hero-winning round as a terminal combat result', () => {
    combat.startCombat({
      name: 'Fragile Shade',
      health: 4,
      speed: 0,
      brawn: 0,
      magic: 0,
      armour: 0,
      customRules: ''
    });

    const result = combat.rollRound({
      heroSpeedDice: [6, 6],
      opponentSpeedDice: [1, 1],
      damageDie: 4
    });

    if (!result) {
      fail('Expected a lethal hero-winning round result.');
      return;
    }

    expect(result.outcome).toBe('hero-wins');
    expect(combat.state().status).toBe('hero-victory');
    expect(combat.state().opponent?.health.current).toBe(0);
    expect(combat.state().round).toBe(1);
    expect(combat.state().lastRound).toBe(result);
    expect(combat.state().log[0]?.message).toBe(result.summary);
  });

  it('resolves a lethal opponent-winning round as a terminal combat result', () => {
    heroStore.adjustCombatHealth(-25);
    combat.startCombat({
      name: 'Ogre',
      health: 10,
      speed: 4,
      brawn: 5,
      magic: 0,
      armour: 0,
      customRules: ''
    });

    const result = combat.rollRound({
      heroSpeedDice: [1, 1],
      opponentSpeedDice: [6, 6],
      damageDie: 3
    });

    if (!result) {
      fail('Expected a lethal opponent-winning round result.');
      return;
    }

    expect(result.outcome).toBe('opponent-wins');
    expect(combat.state().status).toBe('opponent-victory');
    expect(heroStore.hero().attributes.health.current).toBe(0);
    expect(combat.state().round).toBe(1);
    expect(combat.state().lastRound).toBe(result);
    expect(combat.state().log[0]?.message).toBe(result.summary);
  });

  it('records a zero-damage round when armour absorbs the full damage score', () => {
    combat.startCombat({
      name: 'Iron Guardian',
      health: 10,
      speed: 0,
      brawn: 0,
      magic: 0,
      armour: 6,
      customRules: ''
    });

    const result = combat.rollRound({
      heroSpeedDice: [6, 6],
      opponentSpeedDice: [1, 1],
      damageDie: 1
    });

    expect(result).toEqual(
      jasmine.objectContaining({
        outcome: 'hero-wins',
        damageScore: 1,
        damageAfterArmour: 0
      })
    );
    expect(combat.state().opponent?.health.current).toBe(10);
    expect(combat.state().status).toBe('active');
    expect(combat.state().round).toBe(2);
    expect(combat.state().log[0]?.message).toContain('deals 0 damage');
  });

  it('records a stand-off without dealing damage', () => {
    combat.startCombat({
      name: 'Mirror Shade',
      health: 10,
      speed: 0,
      brawn: 1,
      magic: 0,
      armour: 0,
      customRules: ''
    });

    const result = combat.rollRound({
      heroSpeedDice: [3, 3],
      opponentSpeedDice: [3, 3]
    });

    expect(result?.outcome).toBe('stand-off');
    expect(heroStore.hero().attributes.health.current).toBe(30);
    expect(combat.state().opponent?.health.current).toBe(10);
    expect(combat.state().round).toBe(2);
  });

  it('marks active ability instances and preserves marks across resolved rounds', () => {
    equipItem('main-hand', 'Charm Ring', ['charm']);
    expect(
      heroStore.setCareer({ name: 'Skirmisher', abilityIds: ['reckless', 'parry'] })
    ).toBeTrue();
    expect(
      heroStore.addBackpackItem({
        name: 'Battle Tonic',
        kind: 'consumable',
        charges: 2,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    const backpackItem = heroStore.hero().backpack[0];

    if (!backpackItem) {
      fail('Expected Battle Tonic to be in the backpack.');
      return;
    }

    startBasicCombat();
    const reckless = createSharedCombatAbilityInstanceId('reckless');
    const parry = createSharedCombatAbilityInstanceId('parry');
    const charm = originAbilityInstanceId('charm', 'Charm Ring');

    expect(combat.setAbilityMarked(reckless, true)).toBeTrue();
    expect(combat.setAbilityMarked(parry, true)).toBeTrue();
    expect(combat.setAbilityMarked(charm, true)).toBeTrue();
    expect(combat.setAbilityMarked(charm, true)).toBeFalse();
    expect(combat.setAbilityMarked(charm, false)).toBeTrue();
    expect(combat.setAbilityMarked(charm, false)).toBeFalse();
    expect(combat.state().markedAbilityInstanceIds).toEqual([reckless, parry]);

    expect(combat.markBackpackItemUsed(backpackItem.id)).toBeTrue();
    expect(heroStore.hero().backpack[0]?.charges).toBe(1);

    combat.rollRound({
      heroSpeedDice: [3, 3],
      opponentSpeedDice: [3, 3]
    });

    expect(combat.state().markedAbilityInstanceIds).toEqual([reckless, parry]);
    expect(combat.state().usedBackpackItemId).toBeNull();

    expect(combat.markBackpackItemUsed(backpackItem.id)).toBeTrue();
    expect(combat.state().usedBackpackItemId).toBe(backpackItem.id);
    expect(heroStore.hero().backpack).toEqual([]);
  });

  it('allows one consumable item per round without consuming another item', () => {
    expect(
      heroStore.addBackpackItem({
        name: 'First Tonic',
        kind: 'consumable',
        charges: 2,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    expect(
      heroStore.addBackpackItem({
        name: 'Second Tonic',
        kind: 'consumable',
        charges: 2,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    const [firstTonic, secondTonic] = heroStore.hero().backpack;

    if (!firstTonic || !secondTonic) {
      fail('Expected both test consumables to be in the backpack.');
      return;
    }

    startBasicCombat();

    expect(combat.markBackpackItemUsed(firstTonic.id)).toBeTrue();
    expect(combat.markBackpackItemUsed(secondTonic.id)).toBeFalse();
    expect(heroStore.hero().backpack.find((item) => item.id === firstTonic.id)?.charges).toBe(1);
    expect(heroStore.hero().backpack.find((item) => item.id === secondTonic.id)?.charges).toBe(2);

    combat.rollRound({
      heroSpeedDice: [3, 3],
      opponentSpeedDice: [3, 3]
    });

    expect(combat.markBackpackItemUsed(secondTonic.id)).toBeTrue();
    expect(heroStore.hero().backpack.find((item) => item.id === secondTonic.id)?.charges).toBe(1);
  });

  it('does not mark a backpack action when the item cannot be consumed', () => {
    expect(
      heroStore.addBackpackItem({
        name: 'Quest Map',
        kind: 'quest',
        grantedAbilityIds: []
      })
    ).toBeTrue();
    const questMap = heroStore.hero().backpack[0];

    if (!questMap) {
      fail('Expected Quest Map to be in the backpack.');
      return;
    }

    startBasicCombat();

    expect(combat.markBackpackItemUsed(questMap.id)).toBeFalse();
    expect(combat.state().usedBackpackItemId).toBeNull();
    expect(heroStore.hero().backpack).toEqual([questMap]);
  });

  it('rejects inactive, passive, invalid, and terminal ability checklist changes', () => {
    equipItem('main-hand', 'Battle Ring', ['parry', 'barbs']);

    expect(combat.setAbilityMarked('missing', true)).toBeFalse();
    startBasicCombat();
    const parry = createSharedCombatAbilityInstanceId('parry');
    const barbs = createSharedCombatAbilityInstanceId('barbs');

    expect(combat.setAbilityMarked('missing', true)).toBeFalse();
    expect(combat.setAbilityMarked(barbs, true)).toBeFalse();
    expect(combat.setAbilityMarked(parry, true)).toBeTrue();
    expect(combat.setOpponentHealth(0)).toBeTrue();
    expect(combat.setAbilityMarked(parry, false)).toBeFalse();
    expect(combat.state().markedAbilityInstanceIds).toEqual([parry]);
  });

  it('tracks duplicate multi-instance ability sources independently and resets checklist marks with combat', () => {
    equipItem('main-hand', 'Charm Ring', ['charm', 'channel']);
    equipItem('left-hand', 'Charm Wand', ['charm', 'channel']);
    startBasicCombat();

    const ringCharm = originAbilityInstanceId('charm', 'Charm Ring');
    const wandCharm = originAbilityInstanceId('charm', 'Charm Wand');
    const ringChannel = originAbilityInstanceId('channel', 'Charm Ring');
    const wandChannel = originAbilityInstanceId('channel', 'Charm Wand');

    expect(ringCharm).not.toBe(wandCharm);
    expect(ringChannel).not.toBe(wandChannel);
    expect(combat.setAbilityMarked(ringCharm, true)).toBeTrue();
    expect(combat.setAbilityMarked(wandCharm, true)).toBeTrue();
    expect(combat.setAbilityMarked(ringChannel, true)).toBeTrue();
    expect(combat.setAbilityMarked(wandChannel, true)).toBeTrue();
    expect(combat.state().markedAbilityInstanceIds).toEqual([
      ringCharm,
      wandCharm,
      ringChannel,
      wandChannel
    ]);

    combat.endCombat();
    expect(combat.state().markedAbilityInstanceIds).toEqual([]);

    startBasicCombat();
    expect(combat.state().markedAbilityInstanceIds).toEqual([]);
  });

  it('groups ordinary ability origins into one checklist item', () => {
    equipItem('main-hand', 'Dodge Ring', ['dodge']);
    equipItem('left-hand', 'Dodge Wand', ['dodge']);
    startBasicCombat();

    const dodge = createSharedCombatAbilityInstanceId('dodge');
    const ringDodge = originAbilityInstanceId('dodge', 'Dodge Ring');
    const wandDodge = originAbilityInstanceId('dodge', 'Dodge Wand');

    expect(combat.setAbilityMarked(ringDodge, true)).toBeFalse();
    expect(combat.setAbilityMarked(wandDodge, true)).toBeFalse();
    expect(combat.setAbilityMarked(dodge, true)).toBeTrue();
    expect(combat.state().markedAbilityInstanceIds).toEqual([dodge]);
  });

  it('does not allow marking a source after its final consumable charge removes it', () => {
    expect(
      heroStore.addBackpackItem({
        name: 'Charm Tonic',
        kind: 'consumable',
        charges: 1,
        grantedAbilityIds: ['charm']
      })
    ).toBeTrue();
    const charmTonic = heroStore.hero().backpack[0];

    if (!charmTonic) {
      fail('Expected Charm Tonic to be in the backpack.');
      return;
    }

    startBasicCombat();
    const charm = originAbilityInstanceId('charm', 'Charm Tonic');

    expect(combat.markBackpackItemUsed(charmTonic.id)).toBeTrue();
    expect(heroStore.activeAbilities().map((ability) => ability.id)).not.toContain('charm');
    expect(combat.setAbilityMarked(charm, true)).toBeFalse();
  });

  it('keeps a shared ability mark for the active combat when its source changes', () => {
    expect(
      heroStore.addBackpackItem({
        name: 'Dodge Tonic',
        kind: 'consumable',
        charges: 1,
        grantedAbilityIds: ['dodge']
      })
    ).toBeTrue();
    const dodgeTonic = heroStore.hero().backpack[0];

    if (!dodgeTonic) {
      fail('Expected Dodge Tonic to be in the backpack.');
      return;
    }

    startBasicCombat();
    const dodge = createSharedCombatAbilityInstanceId('dodge');

    expect(combat.setAbilityMarked(dodge, true)).toBeTrue();
    expect(combat.markBackpackItemUsed(dodgeTonic.id)).toBeTrue();
    expect(combat.state().markedAbilityInstanceIds).toEqual([dodge]);

    equipItem('main-hand', 'Dodge Ring', ['dodge']);

    expect(combat.setAbilityMarked(dodge, true)).toBeFalse();
    expect(combat.setAbilityMarked(dodge, false)).toBeTrue();
  });

  it('restores hero health to maximum when combat ends', () => {
    startBasicCombat();

    expect(combat.setHeroHealth(12)).toBeTrue();

    combat.endCombat();

    expect(combat.state().status).toBe('idle');
    expect(heroStore.hero().attributes.health.current).toBe(30);
  });

  it('does not add health history when ending combat at maximum health', () => {
    startBasicCombat();
    const historyBeforeEndingCombat = heroStore.hero().history.length;

    combat.endCombat();

    expect(heroStore.hero().attributes.health.current).toBe(30);
    expect(heroStore.hero().history.length).toBe(historyBeforeEndingCombat);
  });

  it('does not restore health when ending combat while idle', () => {
    heroStore.adjustCombatHealth(-8);
    const historyBeforeEndingCombat = heroStore.hero().history.length;

    combat.endCombat();

    expect(combat.state().status).toBe('idle');
    expect(heroStore.hero().attributes.health.current).toBe(22);
    expect(heroStore.hero().history.length).toBe(historyBeforeEndingCombat);
  });

  it('resets combat-session state when combat ends', () => {
    expect(
      heroStore.addBackpackItem({
        name: 'Battle Tonic',
        kind: 'consumable',
        charges: 2,
        grantedAbilityIds: ['dodge']
      })
    ).toBeTrue();
    const backpackItem = heroStore.hero().backpack[0];

    if (!backpackItem) {
      fail('Expected Battle Tonic to be in the backpack.');
      return;
    }

    startBasicCombat();
    expect(combat.setTemporaryModifier('hero', 'speed', 2)).toBeTrue();
    expect(combat.setTemporaryModifier('opponent', 'speed', 2)).toBeTrue();
    expect(combat.updateCustomRules('Apply the wisp effect.')).toBeTrue();
    expect(combat.setAbilityMarked(createSharedCombatAbilityInstanceId('dodge'), true)).toBeTrue();
    expect(combat.markBackpackItemUsed(backpackItem.id)).toBeTrue();
    expect(
      combat.rollRound({
        heroSpeedDice: [3, 3],
        opponentSpeedDice: [3, 3]
      })
    ).not.toBeNull();

    combat.endCombat();

    expect(combat.state()).toEqual(
      jasmine.objectContaining({
        status: 'idle',
        round: 1,
        opponent: null,
        heroModifiers: { speed: 0, brawn: 0, magic: 0, armour: 0 },
        opponentModifiers: { speed: 0, brawn: 0, magic: 0, armour: 0 },
        markedAbilityInstanceIds: [],
        usedBackpackItemId: null,
        customRules: '',
        lastRound: null,
        log: []
      })
    );
  });

  it('updates custom rules only while combat is active', () => {
    expect(combat.updateCustomRules('Idle rule')).toBeFalse();
    startBasicCombat();

    const rules = 'First line.\nSecond line.';

    expect(combat.updateCustomRules(rules)).toBeTrue();
    expect(combat.state().customRules).toBe(rules);
    expect(combat.updateCustomRules(rules)).toBeFalse();

    expect(combat.setOpponentHealth(0)).toBeTrue();
    expect(combat.updateCustomRules('Terminal rule')).toBeFalse();
    expect(combat.state().customRules).toBe(rules);
  });

  it('allows manual health adjustments for custom rules', () => {
    combat.startCombat({
      name: 'Spite Wisp',
      health: 5,
      speed: 0,
      brawn: 0,
      magic: 0,
      armour: 0,
      customRules: ''
    });

    expect(combat.adjustHeroHealth(-1)).toBeTrue();
    expect(combat.adjustOpponentHealth(-2)).toBeTrue();

    expect(heroStore.hero().attributes.health.current).toBe(29);
    expect(combat.state().opponent?.health.current).toBe(3);
    expect(combat.state().log.length).toBe(2);
  });

  it('sets hero health directly and resolves defeat at zero', () => {
    combat.startCombat({
      name: 'Spite Wisp',
      health: 5,
      speed: 0,
      brawn: 0,
      magic: 0,
      armour: 0,
      customRules: ''
    });

    expect(combat.setHeroHealth(0)).toBeTrue();

    expect(heroStore.hero().attributes.health.current).toBe(0);
    expect(combat.state().status).toBe('opponent-victory');
    expect(combat.state().log[0]?.message).toBe('Hero health adjusted from 30 to 0.');
  });

  it('reconciles combat status when importing a defeated hero during combat', () => {
    startBasicCombat();
    const importedHero = JSON.parse(heroStore.exportHero()) as {
      attributes: { health: { current: number } };
    };
    importedHero.attributes.health.current = 0;

    expect(heroStore.importHero(JSON.stringify(importedHero)).ok).toBeTrue();
    TestBed.tick();

    expect(combat.state().status).toBe('opponent-victory');
    expect(combat.setTemporaryModifier('hero', 'speed', 2)).toBeFalse();
    expect(combat.updateCustomRules('The hero is defeated.')).toBeFalse();
  });

  it('sets opponent health directly and resolves hero victory at zero', () => {
    combat.startCombat({
      name: 'Spite Wisp',
      health: 5,
      speed: 0,
      brawn: 0,
      magic: 0,
      armour: 0,
      customRules: ''
    });

    expect(combat.setOpponentHealth(0)).toBeTrue();

    expect(combat.state().opponent?.health.current).toBe(0);
    expect(combat.state().status).toBe('hero-victory');
    expect(combat.state().log[0]?.message).toBe('Spite Wisp health adjusted from 5 to 0.');
  });

  it('locks combat mutations after a terminal result until combat ends', () => {
    expect(
      heroStore.addBackpackItem({
        name: 'Battle Tonic',
        kind: 'consumable',
        charges: 1,
        grantedAbilityIds: []
      })
    ).toBeTrue();
    const backpackItem = heroStore.hero().backpack[0];

    if (!backpackItem) {
      fail('Expected Battle Tonic to be in the backpack.');
      return;
    }

    startBasicCombat();
    expect(combat.setOpponentHealth(0)).toBeTrue();
    const logLength = combat.state().log.length;

    expect(
      combat.startCombat({
        name: 'Replacement opponent',
        health: 10,
        speed: 0,
        brawn: 0,
        magic: 0,
        armour: 0,
        customRules: ''
      })
    ).toBeFalse();
    expect(combat.setHeroHealth(12)).toBeFalse();
    expect(combat.setOpponentHealth(5)).toBeFalse();
    expect(combat.setTemporaryModifier('hero', 'speed', 2)).toBeFalse();
    expect(combat.updateCustomRules('The fight is already over.')).toBeFalse();
    expect(combat.setAbilityMarked('missing-ability', true)).toBeFalse();
    expect(combat.markBackpackItemUsed(backpackItem.id)).toBeFalse();
    expect(
      combat.rollRound({
        heroSpeedDice: [6, 6],
        opponentSpeedDice: [1, 1],
        damageDie: 6
      })
    ).toBeNull();

    expect(combat.state().status).toBe('hero-victory');
    expect(combat.state().opponent?.health.current).toBe(0);
    expect(combat.state().heroModifiers.speed).toBe(0);
    expect(combat.state().customRules).toBe('');
    expect(combat.state().log.length).toBe(logLength);
    expect(heroStore.hero().attributes.health.current).toBe(30);
    expect(heroStore.hero().backpack).toEqual([backpackItem]);
  });

  it('normalizes direct health edits and skips invalid or unchanged values', () => {
    combat.startCombat({
      name: 'Spite Wisp',
      health: 5,
      speed: 0,
      brawn: 0,
      magic: 0,
      armour: 0,
      customRules: ''
    });

    expect(combat.setHeroHealth(12.9)).toBeTrue();
    expect(heroStore.hero().attributes.health.current).toBe(12);
    expect(combat.setHeroHealth(999)).toBeTrue();
    expect(heroStore.hero().attributes.health.current).toBe(30);
    expect(combat.setHeroHealth(30)).toBeFalse();
    expect(combat.setHeroHealth(Number.NaN)).toBeFalse();

    expect(combat.setOpponentHealth(3.9)).toBeTrue();
    expect(combat.state().opponent?.health.current).toBe(3);
    expect(combat.setOpponentHealth(-10)).toBeTrue();
    expect(combat.state().opponent?.health.current).toBe(0);
    expect(combat.setOpponentHealth(0)).toBeFalse();
    expect(combat.setOpponentHealth(Number.POSITIVE_INFINITY)).toBeFalse();
    expect(combat.state().log.length).toBe(4);
  });

  describe('undoLastRound', () => {
    function startOgreCombat(): void {
      combat.startCombat({
        name: 'Ogre',
        health: 10,
        speed: 4,
        brawn: 5,
        magic: 0,
        armour: 0,
        customRules: ''
      });
    }

    it('hero takes damage: restores hero health, round number, log and last-round result', () => {
      startOgreCombat();
      const result = combat.rollRound({
        heroSpeedDice: [1, 1],
        opponentSpeedDice: [6, 6],
        damageDie: 3
      });

      expect(result?.damageAfterArmour).toBe(8);
      expect(heroStore.hero().attributes.health.current).toBe(22);

      expect(combat.undoLastRound()).toBeTrue();

      expect(heroStore.hero().attributes.health.current).toBe(30);
      expect(combat.state().round).toBe(1);
      expect(combat.state().log.length).toBe(0);
      expect(combat.state().lastRound).toBeNull();
    });

    it('opponent takes damage: restores opponent health, round number, log and last-round result', () => {
      startBasicCombat();
      const result = combat.rollRound({
        heroSpeedDice: [6, 6],
        opponentSpeedDice: [1, 1],
        damageDie: 4
      });

      expect(result?.damageAfterArmour).toBe(4);
      expect(combat.state().opponent?.health.current).toBe(6);

      expect(combat.undoLastRound()).toBeTrue();

      expect(combat.state().opponent?.health.current).toBe(10);
      expect(combat.state().round).toBe(1);
      expect(combat.state().log.length).toBe(0);
      expect(combat.state().lastRound).toBeNull();
    });

    it('stand-off: restores the round number and removes the log entry', () => {
      startBasicCombat();
      const result = combat.rollRound({
        heroSpeedDice: [3, 3],
        opponentSpeedDice: [3, 3]
      });

      expect(result?.outcome).toBe('stand-off');
      expect(combat.state().round).toBe(2);
      expect(combat.state().log.length).toBe(1);

      expect(combat.undoLastRound()).toBeTrue();

      expect(combat.state().round).toBe(1);
      expect(combat.state().log.length).toBe(0);
    });

    it('victory reopens combat: restores active status and opponent health and allows rolling', () => {
      combat.startCombat({
        name: 'Fragile Shade',
        health: 4,
        speed: 0,
        brawn: 0,
        magic: 0,
        armour: 0,
        customRules: ''
      });
      combat.rollRound({
        heroSpeedDice: [6, 6],
        opponentSpeedDice: [1, 1],
        damageDie: 4
      });

      expect(combat.state().status).toBe('hero-victory');
      expect(combat.state().opponent?.health.current).toBe(0);

      expect(combat.undoLastRound()).toBeTrue();

      expect(combat.state().status).toBe('active');
      expect(combat.state().opponent?.health.current).toBe(4);
      expect(combat.canRollRound()).toBeTrue();
    });

    it('defeat reopens combat: restores active status and hero health and allows rolling', () => {
      heroStore.adjustCombatHealth(-25);
      startOgreCombat();
      combat.rollRound({
        heroSpeedDice: [1, 1],
        opponentSpeedDice: [6, 6],
        damageDie: 3
      });

      expect(combat.state().status).toBe('opponent-victory');
      expect(heroStore.hero().attributes.health.current).toBe(0);

      expect(combat.undoLastRound()).toBeTrue();
      TestBed.tick();

      expect(combat.state().status).toBe('active');
      expect(heroStore.hero().attributes.health.current).toBe(5);
      expect(combat.canRollRound()).toBeTrue();
    });

    it('multiple levels: two undos return to the state after round 1 and a third to before round 1', () => {
      startBasicCombat();
      const roundOne = combat.rollRound({
        heroSpeedDice: [6, 6],
        opponentSpeedDice: [1, 1],
        damageDie: 2
      });
      const logAfterRoundOne = combat.state().log;

      combat.rollRound({
        heroSpeedDice: [1, 1],
        opponentSpeedDice: [6, 6],
        damageDie: 3
      });
      combat.rollRound({
        heroSpeedDice: [6, 6],
        opponentSpeedDice: [1, 1],
        damageDie: 1
      });

      expect(roundOne).not.toBeNull();
      expect(heroStore.hero().attributes.health.current).toBe(27);
      expect(combat.state().opponent?.health.current).toBe(7);
      expect(combat.state().round).toBe(4);

      expect(combat.undoLastRound()).toBeTrue();
      expect(combat.undoLastRound()).toBeTrue();

      expect(heroStore.hero().attributes.health.current).toBe(30);
      expect(combat.state().opponent?.health.current).toBe(8);
      expect(combat.state().round).toBe(2);
      expect(combat.state().status).toBe('active');
      expect(combat.state().lastRound).toEqual(roundOne);
      expect(combat.state().log.length).toBe(1);
      expect(combat.state().log).toEqual(logAfterRoundOne);

      expect(combat.undoLastRound()).toBeTrue();

      expect(heroStore.hero().attributes.health.current).toBe(30);
      expect(combat.state().opponent?.health.current).toBe(10);
      expect(combat.state().round).toBe(1);
      expect(combat.state().status).toBe('active');
      expect(combat.state().lastRound).toBeNull();
      expect(combat.state().log.length).toBe(0);
    });

    it('nothing to undo: returns false and changes nothing without rolled rounds or after combat ends', () => {
      startBasicCombat();
      const stateWithoutRounds = combat.state();
      const historyLengthWithoutRounds = heroStore.hero().history.length;

      expect(combat.undoLastRound()).toBeFalse();

      expect(combat.state()).toEqual(stateWithoutRounds);
      expect(heroStore.hero().attributes.health.current).toBe(30);
      expect(heroStore.hero().history.length).toBe(historyLengthWithoutRounds);

      combat.rollRound({
        heroSpeedDice: [1, 1],
        opponentSpeedDice: [6, 6],
        damageDie: 3
      });
      combat.endCombat();
      const idleState = combat.state();
      const historyLengthAfterEnding = heroStore.hero().history.length;

      expect(idleState.status).toBe('idle');
      expect(combat.undoLastRound()).toBeFalse();

      expect(combat.state()).toEqual(idleState);
      expect(heroStore.hero().attributes.health.current).toBe(30);
      expect(heroStore.hero().history.length).toBe(historyLengthAfterEnding);

      startBasicCombat();

      expect(combat.undoLastRound()).toBeFalse();

      expect(combat.state().round).toBe(1);
      expect(combat.state().log.length).toBe(0);
      expect(combat.state().opponent?.health.current).toBe(10);
      expect(heroStore.hero().attributes.health.current).toBe(30);
    });

    it('modifiers are kept: a speed modifier set after the undone round stays at +2', () => {
      startBasicCombat();
      combat.rollRound({
        heroSpeedDice: [3, 3],
        opponentSpeedDice: [3, 3]
      });

      expect(combat.setTemporaryModifier('hero', 'speed', 2)).toBeTrue();

      expect(combat.undoLastRound()).toBeTrue();

      expect(combat.state().round).toBe(1);
      expect(combat.state().heroModifiers.speed).toBe(2);
      expect(combat.heroEffectiveAttributes().speed).toBe(2);
    });

    it('roll after undo: the new round uses the restored round number without duplicate log entries', () => {
      startBasicCombat();
      combat.rollRound({
        heroSpeedDice: [6, 6],
        opponentSpeedDice: [1, 1],
        damageDie: 4
      });

      expect(combat.undoLastRound()).toBeTrue();

      const result = combat.rollRound({
        heroSpeedDice: [6, 6],
        opponentSpeedDice: [1, 1],
        damageDie: 2
      });

      if (!result) {
        fail('Expected a round result after undoing.');
        return;
      }

      expect(result.round).toBe(1);
      expect(combat.state().round).toBe(2);
      expect(combat.state().log.length).toBe(1);
      expect(combat.state().log.map((entry) => entry.round)).toEqual([1]);
      expect(combat.state().log[0]?.message).toBe(result.summary);
    });

    it('history entry: undoing hero damage adds "Health recovered by N." and keeps "Health lost by N."', () => {
      startOgreCombat();
      combat.rollRound({
        heroSpeedDice: [1, 1],
        opponentSpeedDice: [6, 6],
        damageDie: 3
      });
      const lostEntry = heroStore.hero().history[0];
      const historyLengthBeforeUndo = heroStore.hero().history.length;

      expect(lostEntry?.message).toBe('Health lost by 8.');

      expect(combat.undoLastRound()).toBeTrue();

      expect(heroStore.hero().history.length).toBe(historyLengthBeforeUndo + 1);
      expect(heroStore.hero().history[0]?.message).toBe('Health recovered by 8.');
      expect(heroStore.hero().history[1]).toEqual(lostEntry);
    });
  });
});
