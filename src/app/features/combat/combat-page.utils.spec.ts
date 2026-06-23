import { type AbilityDefinition } from '../../core/models/hero.models';
import { createAbilityRuleTextSegments } from './combat-page.utils';

describe('combat page utilities', () => {
  it('renders unresolved linked abilities as plain rule text', () => {
    const ability: AbilityDefinition = {
      id: 'missing-link',
      name: 'Missing link',
      type: 'co',
      rulesText: '(see Missing). Resolve this manually.',
      linkedAbilityNames: ['Missing']
    };

    expect(createAbilityRuleTextSegments(ability, [])).toEqual([
      {
        id: 'text-0',
        kind: 'text',
        text: ability.rulesText
      }
    ]);
  });

  it('matches linked ability names case-insensitively', () => {
    const ability: AbilityDefinition = {
      id: 'faith-and-duty-set',
      name: 'Faith and duty set',
      type: 'set',
      rulesText: 'Use the redemption ability. (See redemption.)',
      linkedAbilityNames: ['Redemption']
    };
    const redemption: AbilityDefinition = {
      id: 'redemption',
      name: 'Redemption',
      type: 'co',
      rulesText: 'Prevent all damage from one combat round.'
    };

    const links = createAbilityRuleTextSegments(ability, [redemption]).filter(
      (segment) => segment.kind === 'link'
    );

    expect(links).toHaveSize(2);
    expect(links.map((segment) => segment.text)).toEqual(['redemption', 'redemption']);
    expect(links.map((segment) => segment.tooltipText)).toEqual([
      redemption.rulesText,
      redemption.rulesText
    ]);
  });
});
