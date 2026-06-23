import { type ActiveAbilityOrigin } from '../models/hero.models';
import {
  createOriginCombatAbilityInstanceId,
  createSharedCombatAbilityInstanceId,
  isCombatChecklistAbilityType,
  isMultiInstanceChecklistAbility
} from './combat-ability-checklist';

describe('combat ability checklist utilities', () => {
  const origin: ActiveAbilityOrigin = {
    kind: 'item',
    sourceId: 'ember-wand',
    sourceName: 'Ember Wand'
  };

  it('creates stable IDs for shared abilities and distinct origins', () => {
    expect(createSharedCombatAbilityInstanceId('dodge')).toBe('dodge:shared');
    expect(createOriginCombatAbilityInstanceId('charm', origin)).toBe('charm:item:ember-wand');
    expect(
      createOriginCombatAbilityInstanceId('charm', {
        ...origin,
        sourceId: 'moon-charm'
      })
    ).toBe('charm:item:moon-charm');
  });

  it('includes active ability types and excludes passive abilities', () => {
    expect(isCombatChecklistAbilityType('sp')).toBeTrue();
    expect(isCombatChecklistAbilityType('co')).toBeTrue();
    expect(isCombatChecklistAbilityType('mo')).toBeTrue();
    expect(isCombatChecklistAbilityType('pa')).toBeFalse();
  });

  it('allows separate checklist rows only for explicit multi-instance abilities', () => {
    expect(isMultiInstanceChecklistAbility('channel')).toBeTrue();
    expect(isMultiInstanceChecklistAbility('charm')).toBeTrue();
    expect(isMultiInstanceChecklistAbility('greater-heal')).toBeTrue();
    expect(isMultiInstanceChecklistAbility('heal')).toBeTrue();
    expect(isMultiInstanceChecklistAbility('regrowth')).toBeTrue();
    expect(isMultiInstanceChecklistAbility('dodge')).toBeFalse();
  });
});
