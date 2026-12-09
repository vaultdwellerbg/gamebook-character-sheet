import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CombatPageComponent } from './combat-page.component';
import { CombatTrackerService } from '../../core/services/combat-tracker.service';
import { HeroStoreService } from '../../core/services/hero-store.service';

describe('CombatPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  const manualSavesStorageKey = 'gamebook-character-sheet.manual-saves';
  let fixture: ComponentFixture<CombatPageComponent>;
  let component: CombatPageComponent;
  let combat: CombatTrackerService;
  let heroStore: HeroStoreService;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    localStorage.removeItem(manualSavesStorageKey);
    await TestBed.configureTestingModule({
      imports: [CombatPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(CombatPageComponent);
    component = fixture.componentInstance;
    combat = TestBed.inject(CombatTrackerService);
    heroStore = TestBed.inject(HeroStoreService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
    localStorage.removeItem(manualSavesStorageKey);
  });

  function host(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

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
    fixture.detectChanges();
  }

  function findInput(label: string): HTMLInputElement {
    const input = host().querySelector<HTMLInputElement>(`input[aria-label="${label}"]`);

    if (!input) {
      throw new Error(`Expected input "${label}" to render.`);
    }

    return input;
  }

  function findButton(label: string): HTMLButtonElement {
    const button = queryButton(label);

    if (!button) {
      throw new Error(`Expected button "${label}" to render.`);
    }

    return button;
  }

  function queryButton(label: string): HTMLButtonElement | null {
    return (
      Array.from(host().querySelectorAll<HTMLButtonElement>('button')).find(
        (candidate) => candidate.textContent?.trim() === label
      ) ?? null
    );
  }

  function queryAbilityCheckbox(abilityName: string, sourceName: string): HTMLInputElement | null {
    return (
      Array.from(host().querySelectorAll<HTMLInputElement>('input[type="checkbox"]')).find(
        (candidate) => {
          const label = candidate.closest('label');
          const renderedAbilityName = label?.querySelector('strong')?.textContent?.trim();
          const sourceText = label
            ?.querySelector('small')
            ?.textContent?.replace(/\s+/g, ' ')
            .trim();

          return renderedAbilityName === abilityName && sourceText === `From: ${sourceName}`;
        }
      ) ?? null
    );
  }

  function findAbilityCheckbox(abilityName: string, sourceName: string): HTMLInputElement {
    const checkbox = queryAbilityCheckbox(abilityName, sourceName);

    if (!checkbox) {
      throw new Error(`Expected ${abilityName} from ${sourceName} to render as a checklist item.`);
    }

    return checkbox;
  }

  function setAbilityCheckbox(checkbox: HTMLInputElement, checked: boolean): void {
    checkbox.checked = checked;
    checkbox.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function findDieButton(name: string): HTMLButtonElement {
    const button = Array.from(host().querySelectorAll<HTMLButtonElement>('.die-square')).find(
      (candidate) =>
        candidate.getAttribute('aria-label') === `Roll ${name} square` ||
        candidate.getAttribute('aria-label')?.startsWith(`Reroll ${name} square,`)
    );

    if (!button) {
      throw new Error(`Expected die button "${name}" to render.`);
    }

    return button;
  }

  function dieValue(name: string): string {
    return findDieButton(name).textContent?.trim() ?? '';
  }

  function roundHeading(): string {
    return host().querySelector('.combat-heading h2')?.textContent?.trim() ?? '';
  }

  function setInput(label: string, value: string): HTMLInputElement {
    const input = findInput(label);
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    return input;
  }

  function expectValidDie(value: string): void {
    const die = Number(value);
    expect(Number.isInteger(die)).toBeTrue();
    expect(die).toBeGreaterThanOrEqual(1);
    expect(die).toBeLessThanOrEqual(6);
  }

  function mockRolls(...dice: number[]): void {
    const rolls = dice.map((die) => (die - 1) / 6);

    spyOn(Math, 'random').and.callFake(() => rolls.shift() ?? 0.5);
  }

  function findAbilityReminderCard(abilityName: string): HTMLElement {
    const card = Array.from(host().querySelectorAll<HTMLElement>('.ability-card')).find(
      (candidate) => candidate.querySelector('strong')?.textContent?.trim() === abilityName
    );

    if (!card) {
      throw new Error(`Expected "${abilityName}" ability reminder to render.`);
    }

    return card;
  }

  function visibleAbilityRuleText(rule: HTMLElement): string {
    return Array.from(rule.childNodes)
      .map((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          return node.textContent ?? '';
        }

        if (!(node instanceof HTMLElement)) {
          return '';
        }

        if (!node.classList.contains('ability-rule-link')) {
          return node.textContent ?? '';
        }

        return Array.from(node.childNodes)
          .map((childNode) => {
            if (childNode.nodeType === Node.TEXT_NODE) {
              return childNode.textContent ?? '';
            }

            if (
              childNode instanceof HTMLElement &&
              !childNode.classList.contains('ability-rule-tooltip')
            ) {
              return childNode.textContent ?? '';
            }

            return '';
          })
          .join('');
      })
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
  }

  it('renders opponent setup controls', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('Assisted Combat Tracker');
    expect(text).toContain('Opponent name');
    expect(text).toContain('Custom combat rules');
    expect(text).toContain('Start combat');
  });

  it('starts combat from the setup form', () => {
    const host = fixture.nativeElement as HTMLElement;
    const opponentName = host.querySelector<HTMLInputElement>('input[type="text"]');
    const startButton = Array.from(host.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Start combat'
    );

    if (!opponentName || !startButton) {
      fail('Expected combat setup controls to render.');
      return;
    }

    opponentName.value = 'Bone Knight';
    opponentName.dispatchEvent(new Event('input'));
    startButton?.click();
    fixture.detectChanges();

    expect(combat.state().opponent?.name).toBe('Bone Knight');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Round 1');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Bone Knight');
  });

  it('updates temporary modifiers from the page', () => {
    startBasicCombat();

    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      'input[aria-label="Hero temporary speed modifier"]'
    );

    if (!input) {
      fail('Expected the hero speed modifier input to render.');
      return;
    }

    input.value = '3';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(combat.heroEffectiveAttributes().speed).toBe(3);
    expect(input.value).toBe('3');
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('+3 temp');
  });

  it('updates multiline custom rules from the active combat textarea', () => {
    startBasicCombat();
    const rules = 'First line.\nSecond line.';
    const textarea = host().querySelector<HTMLTextAreaElement>('textarea');

    if (!textarea) {
      fail('Expected active combat rules textarea to render.');
      return;
    }

    textarea.value = rules;
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(combat.state().customRules).toBe(rules);
    expect(textarea.value).toBe(rules);
  });

  it('renders editable combatant health inputs without health adjustment buttons', () => {
    startBasicCombat();
    const element = host();

    expect(element.querySelector('input[aria-label="Hero current health"]')).not.toBeNull();
    expect(element.querySelector('input[aria-label="Opponent current health"]')).not.toBeNull();
    const healthLabels = Array.from(element.querySelectorAll('.health-label')).map((label) =>
      label.textContent?.trim()
    );

    expect(healthLabels).toEqual(['Health:', 'Health:']);
    expect(element.textContent).not.toContain('Health 30/30');
    expect(element.textContent).not.toContain('Health 10/10');
    expect(element.textContent).not.toContain('Hero current health');
    expect(element.textContent).not.toContain('Opponent current health');
    expect(element.querySelectorAll('.combatant-card > header span').length).toBe(0);
    expect(element.textContent).not.toContain('Hero loses 1 health');
    expect(element.textContent).not.toContain('Hero gains 1 health');
    expect(element.textContent).not.toContain('Opponent loses 1 health');
    expect(element.textContent).not.toContain('Opponent gains 1 health');
  });

  it('updates combatant health from direct inputs', () => {
    startBasicCombat();
    setInput('Hero current health', '24');
    setInput('Opponent current health', '4');

    expect(heroStore.hero().attributes.health.current).toBe(24);
    expect(combat.state().opponent?.health.current).toBe(4);

    setInput('Hero current health', '');

    expect(heroStore.hero().attributes.health.current).toBe(24);
  });

  it('does not render temporary modifier increment or decrement buttons', () => {
    startBasicCombat();

    const modifierButtons = (fixture.nativeElement as HTMLElement).querySelectorAll(
      'button[aria-label*="temporary"]'
    );

    expect(modifierButtons.length).toBe(0);
  });

  it('renders manual dice controls after combat starts', () => {
    startBasicCombat();
    const text = host().textContent ?? '';

    expect(text).toContain('Dice');
    expect(findDieButton('hero speed die 1').textContent?.trim()).toBe('–');
    expect(findDieButton('hero speed die 2').textContent?.trim()).toBe('–');
    expect(findDieButton('opponent speed die 1').textContent?.trim()).toBe('–');
    expect(findDieButton('opponent speed die 2').textContent?.trim()).toBe('–');
    expect(findDieButton('damage die').textContent?.trim()).toBe('–');
    expect(findDieButton('free d6').textContent?.trim()).toBe('–');
    expect(host().querySelector('input[aria-label="Hero speed die 1"]')).toBeNull();
    expect(host().querySelector('input[aria-label="Free d6"]')).toBeNull();
    expect(findButton('Roll hero speed dice')).not.toBeNull();
    expect(queryButton('Reroll hero speed die 1')).toBeNull();
    expect(queryButton('Reroll hero speed die 2')).toBeNull();
    expect(queryButton('Reroll opponent speed die 1')).toBeNull();
    expect(queryButton('Reroll opponent speed die 2')).toBeNull();
    expect(queryButton('Reroll damage die')).toBeNull();
    expect(findButton('Roll free d6')).not.toBeNull();
  });

  it('rolls grouped dice and rerolls only the targeted die', () => {
    mockRolls(2, 5, 4, 5, 6);
    startBasicCombat();

    findButton('Roll hero speed dice').click();
    fixture.detectChanges();

    expect(dieValue('hero speed die 1')).toBe('2');
    expect(dieValue('hero speed die 2')).toBe('5');
    expect(dieValue('opponent speed die 1')).toBe('–');

    findDieButton('opponent speed die 1').click();
    findDieButton('opponent speed die 2').click();
    fixture.detectChanges();
    const opponentFirstDie = dieValue('opponent speed die 1');
    const opponentSecondDie = dieValue('opponent speed die 2');

    findDieButton('hero speed die 1').click();
    fixture.detectChanges();

    expect(dieValue('hero speed die 1')).toBe('6');
    expect(dieValue('opponent speed die 1')).toBe(opponentFirstDie);
    expect(dieValue('opponent speed die 2')).toBe(opponentSecondDie);
  });

  it('keeps the free d6 separate from round resolution state', () => {
    mockRolls(4);
    startBasicCombat();

    findButton('Roll free d6').click();
    fixture.detectChanges();

    expectValidDie(dieValue('free d6'));
    expect(combat.state().log.length).toBe(0);
    expect(findButton('Resolve base round').disabled).toBeTrue();
  });

  it('enables manual resolution only when required dice are valid', () => {
    mockRolls(3, 3, 3, 3, 6, 4);
    startBasicCombat();
    const resolveButton = findButton('Resolve base round');

    expect(resolveButton.disabled).toBeTrue();

    findButton('Roll hero speed dice').click();
    findButton('Roll opponent speed dice').click();
    fixture.detectChanges();

    expect(resolveButton.disabled).toBeFalse();

    findDieButton('hero speed die 1').click();
    fixture.detectChanges();

    expect(resolveButton.disabled).toBeTrue();

    findButton('Roll damage die').click();
    fixture.detectChanges();

    expect(resolveButton.disabled).toBeFalse();
  });

  it('resolves from manual dice and clears only round dice', () => {
    mockRolls(6, 6, 1, 1, 5, 4);
    startBasicCombat();
    findButton('Roll hero speed dice').click();
    findButton('Roll opponent speed dice').click();
    findButton('Roll damage die').click();
    findButton('Roll free d6').click();
    fixture.detectChanges();

    findButton('Resolve base round').click();
    fixture.detectChanges();

    const text = host().textContent ?? '';

    expect(text).toContain('Round 1: hero wins');
    expect(text).toContain('Hero speed 6 + 6');
    expect(dieValue('hero speed die 1')).toBe('–');
    expect(dieValue('hero speed die 2')).toBe('–');
    expect(dieValue('opponent speed die 1')).toBe('–');
    expect(dieValue('opponent speed die 2')).toBe('–');
    expect(dieValue('damage die')).toBe('–');
    expect(dieValue('free d6')).toBe('4');
  });

  it('clears all dice before a new combat starts', () => {
    mockRolls(2, 3, 4, 5, 6, 1);
    startBasicCombat();
    findButton('Roll hero speed dice').click();
    findButton('Roll opponent speed dice').click();
    findButton('Roll damage die').click();
    findButton('Roll free d6').click();
    fixture.detectChanges();

    expect(dieValue('hero speed die 1')).toBe('2');
    expect(dieValue('damage die')).toBe('6');
    expect(dieValue('free d6')).toBe('1');

    component['endCombat']();
    component['startCombat']();
    fixture.detectChanges();

    expect(dieValue('hero speed die 1')).toBe('–');
    expect(dieValue('hero speed die 2')).toBe('–');
    expect(dieValue('opponent speed die 1')).toBe('–');
    expect(dieValue('opponent speed die 2')).toBe('–');
    expect(dieValue('damage die')).toBe('–');
    expect(dieValue('free d6')).toBe('–');
    expect(findButton('Resolve base round').disabled).toBeTrue();
  });

  it('marks independent ability checklist entries without disabling unused sources', () => {
    heroStore.setCareer({ name: 'Skirmisher', abilityIds: ['reckless', 'parry'] });
    heroStore.saveEquippedItem('main-hand', {
      name: 'Charm Ring',
      grantedAbilityIds: ['charm']
    });
    heroStore.saveEquippedItem('left-hand', {
      name: 'Charm Wand',
      grantedAbilityIds: ['charm']
    });
    heroStore.addBackpackItem({
      name: 'Battle Tonic',
      kind: 'consumable',
      charges: 2,
      grantedAbilityIds: []
    });
    const backpackItem = heroStore.hero().backpack[0];

    if (!backpackItem) {
      fail('Expected the test backpack item to be added.');
      return;
    }

    combat.startCombat({
      name: 'Bandit',
      health: 10,
      speed: 0,
      brawn: 0,
      magic: 0,
      armour: 0,
      customRules: ''
    });
    fixture.detectChanges();

    const reckless = findAbilityCheckbox('Reckless', 'Skirmisher');
    const parry = findAbilityCheckbox('Parry', 'Skirmisher');
    const ringCharm = findAbilityCheckbox('Charm', 'Charm Ring');
    const wandCharm = findAbilityCheckbox('Charm', 'Charm Wand');

    setAbilityCheckbox(reckless, true);
    setAbilityCheckbox(parry, true);
    setAbilityCheckbox(ringCharm, true);
    component['markBackpackItemUsed'](backpackItem.id);
    fixture.detectChanges();

    expect(reckless.checked).toBeTrue();
    expect(parry.checked).toBeTrue();
    expect(ringCharm.checked).toBeTrue();
    expect(wandCharm.checked).toBeFalse();
    expect(ringCharm.disabled).toBeFalse();
    expect(wandCharm.disabled).toBeFalse();
    expect(combat.state().usedBackpackItemId).toBe(backpackItem.id);
    expect(heroStore.hero().backpack[0]?.charges).toBe(1);
    expect(findButton('Use Battle Tonic').disabled).toBeTrue();
  });

  it('renders combat backpack actions only for consumables with positive charges', () => {
    heroStore.addBackpackItem({
      name: 'Battle Tonic',
      kind: 'consumable',
      charges: 1,
      grantedAbilityIds: []
    });
    heroStore.addBackpackItem({
      name: 'Empty Tonic',
      kind: 'consumable',
      charges: 0,
      grantedAbilityIds: []
    });
    heroStore.addBackpackItem({
      name: 'Field Manual',
      kind: 'misc',
      grantedAbilityIds: ['heal']
    });
    heroStore.addBackpackItem({
      name: 'Quest Map',
      kind: 'quest',
      grantedAbilityIds: []
    });
    startBasicCombat();

    expect(findButton('Use Battle Tonic')).not.toBeNull();
    expect(queryButton('Use Empty Tonic')).toBeNull();
    expect(queryButton('Use Field Manual')).toBeNull();
    expect(queryButton('Use Quest Map')).toBeNull();
    expect(host().textContent).toContain('Heal');
  });

  it('removes final-charge backpack abilities from combat actions and reminders', () => {
    heroStore.addBackpackItem({
      name: 'Charm Tonic',
      kind: 'consumable',
      charges: 1,
      grantedAbilityIds: ['charm']
    });
    startBasicCombat();

    expect(findButton('Use Charm Tonic')).not.toBeNull();
    expect(findAbilityCheckbox('Charm', 'Charm Tonic')).not.toBeNull();
    expect(host().textContent).toContain('Charm');

    findButton('Use Charm Tonic').click();
    fixture.detectChanges();

    expect(queryButton('Use Charm Tonic')).toBeNull();
    expect(queryAbilityCheckbox('Charm', 'Charm Tonic')).toBeNull();
    expect(host().textContent).not.toContain('Charm');
  });

  it('disables terminal combat mutation controls while leaving End combat available', () => {
    heroStore.setCareer({ name: 'Skirmisher', abilityIds: ['reckless', 'parry'] });
    heroStore.saveEquippedItem('main-hand', {
      name: 'Charm Ring',
      grantedAbilityIds: ['charm']
    });
    heroStore.addBackpackItem({
      name: 'Battle Tonic',
      kind: 'consumable',
      charges: 1,
      grantedAbilityIds: []
    });
    startBasicCombat();
    combat.setOpponentHealth(0);
    fixture.detectChanges();

    const customRules = host().querySelector<HTMLTextAreaElement>('textarea');

    if (!customRules) {
      fail('Expected custom rules textarea to render.');
      return;
    }

    expect(findInput('Hero current health').disabled).toBeTrue();
    expect(findInput('Opponent current health').disabled).toBeTrue();
    expect(findInput('Hero temporary speed modifier').disabled).toBeTrue();
    expect(findInput('Opponent temporary speed modifier').disabled).toBeTrue();
    expect(customRules.disabled).toBeTrue();
    expect(findButton('Roll hero speed dice').disabled).toBeTrue();
    expect(findButton('Roll opponent speed dice').disabled).toBeTrue();
    expect(findButton('Roll damage die').disabled).toBeTrue();
    expect(findButton('Roll free d6').disabled).toBeTrue();
    expect(findDieButton('hero speed die 1').disabled).toBeTrue();
    expect(findDieButton('free d6').disabled).toBeTrue();
    expect(findButton('Resolve base round').disabled).toBeTrue();
    expect(findAbilityCheckbox('Reckless', 'Skirmisher').disabled).toBeTrue();
    expect(findAbilityCheckbox('Parry', 'Skirmisher').disabled).toBeTrue();
    expect(findAbilityCheckbox('Charm', 'Charm Ring').disabled).toBeTrue();
    expect(findButton('Use Battle Tonic').disabled).toBeTrue();
    expect(findButton('End combat').disabled).toBeFalse();
  });

  it('locks combat controls after opponent victory as well', () => {
    startBasicCombat();
    combat.setHeroHealth(0);
    fixture.detectChanges();

    expect(host().textContent).toContain('Opponent victory');
    expect(findInput('Hero current health').disabled).toBeTrue();
    expect(findInput('Opponent temporary speed modifier').disabled).toBeTrue();
    expect(findButton('Roll opponent speed dice').disabled).toBeTrue();
    expect(findDieButton('damage die').disabled).toBeTrue();
    expect(findButton('Resolve base round').disabled).toBeTrue();
    expect(findButton('End combat').disabled).toBeFalse();
  });

  it('keeps multi-instance abilities separate while grouping ordinary abilities and leaving passives as reminders', () => {
    heroStore.saveEquippedItem('main-hand', {
      name: 'Charm Ring',
      grantedAbilityIds: ['charm', 'channel', 'barbs', 'dodge']
    });
    heroStore.saveEquippedItem('left-hand', {
      name: 'Charm Wand',
      grantedAbilityIds: ['charm', 'channel', 'dodge']
    });
    startBasicCombat();

    expect(host().textContent).toContain('Ability Checklist');
    const ringCharm = findAbilityCheckbox('Charm', 'Charm Ring');
    const wandCharm = findAbilityCheckbox('Charm', 'Charm Wand');
    const ringChannel = findAbilityCheckbox('Channel', 'Charm Ring');
    const wandChannel = findAbilityCheckbox('Channel', 'Charm Wand');
    const dodge = findAbilityCheckbox('Dodge', 'Charm Ring, Charm Wand');

    expect(queryAbilityCheckbox('Barbs', 'Charm Ring')).toBeNull();
    expect(host().textContent).toContain('Barbs');
    expect(ringCharm.checked).toBeFalse();
    expect(wandCharm.checked).toBeFalse();
    expect(ringChannel.checked).toBeFalse();
    expect(wandChannel.checked).toBeFalse();
    expect(dodge.checked).toBeFalse();
    expect(
      Array.from(host().querySelectorAll<HTMLInputElement>('input[type="checkbox"]')).filter(
        (candidate) =>
          candidate.closest('label')?.querySelector('strong')?.textContent?.trim() === 'Dodge'
      )
    ).toHaveSize(1);

    setAbilityCheckbox(ringCharm, true);
    setAbilityCheckbox(ringChannel, true);
    setAbilityCheckbox(dodge, true);

    expect(findAbilityCheckbox('Charm', 'Charm Ring').checked).toBeTrue();
    expect(findAbilityCheckbox('Charm', 'Charm Wand').checked).toBeFalse();
    expect(findAbilityCheckbox('Channel', 'Charm Ring').checked).toBeTrue();
    expect(findAbilityCheckbox('Channel', 'Charm Wand').checked).toBeFalse();
    expect(findAbilityCheckbox('Dodge', 'Charm Ring, Charm Wand').checked).toBeTrue();
  });

  it('renders passive abilities as non-interactive checklist references and full reminders', () => {
    heroStore.saveEquippedItem('main-hand', {
      name: 'Barbed Cloak',
      grantedAbilityIds: ['barbs']
    });
    startBasicCombat();

    const passiveSection = Array.from(
      host().querySelectorAll<HTMLElement>('.action-stack section')
    ).find((section) => section.querySelector('h3')?.textContent?.trim() === 'Passive ability');

    if (!passiveSection) {
      fail('Expected the Passive ability section to render.');
      return;
    }

    expect(passiveSection.textContent).toContain('Barbs');
    expect(passiveSection.textContent).toContain('From: Barbed Cloak');
    expect(passiveSection.querySelector('input')).toBeNull();
    expect(passiveSection.querySelector('button')).toBeNull();

    const reminder = findAbilityReminderCard('Barbs');
    expect(reminder.textContent).toContain(
      'You automatically inflict 1 damage to all of your opponents, at the end of every combat round.'
    );
  });

  it('shows manually added hero abilities in the combat checklist and reminders', () => {
    expect(heroStore.addHeroAbility('prophecy')).toBeTrue();
    startBasicCombat();

    const prophecy = findAbilityCheckbox('Prophecy', 'Hero');

    expect(prophecy.checked).toBeFalse();
    expect(findAbilityReminderCard('Prophecy').textContent).toContain(
      'Use this ability when you have lost a combat round'
    );

    setAbilityCheckbox(prophecy, true);

    expect(findAbilityCheckbox('Prophecy', 'Hero').checked).toBeTrue();
  });

  it('shows a manually added passive hero ability only as a reference', () => {
    expect(heroStore.addHeroAbility('barbs')).toBeTrue();
    startBasicCombat();

    const passiveSection = Array.from(
      host().querySelectorAll<HTMLElement>('.action-stack section')
    ).find((section) => section.querySelector('h3')?.textContent?.trim() === 'Passive ability');

    if (!passiveSection) {
      fail('Expected the Passive ability section to render.');
      return;
    }

    expect(passiveSection.textContent).toContain('From: Hero');
    expect(passiveSection.textContent).toContain('Barbs');
    expect(queryAbilityCheckbox('Barbs', 'Hero')).toBeNull();
    expect(findAbilityReminderCard('Barbs').textContent).toContain(
      'You automatically inflict 1 damage to all of your opponents'
    );
  });

  it('groups passive ability origins into one reference row', () => {
    heroStore.saveEquippedItem('main-hand', {
      name: 'Barbed Cloak',
      grantedAbilityIds: ['barbs']
    });
    heroStore.saveEquippedItem('left-hand', {
      name: 'Barbed Ring',
      grantedAbilityIds: ['barbs']
    });
    startBasicCombat();

    const passiveSection = Array.from(
      host().querySelectorAll<HTMLElement>('.action-stack section')
    ).find((section) => section.querySelector('h3')?.textContent?.trim() === 'Passive ability');

    if (!passiveSection) {
      fail('Expected the Passive ability section to render.');
      return;
    }

    const rows = passiveSection.querySelectorAll('.passive-ability-item');

    expect(rows).toHaveSize(1);
    expect(rows[0]?.querySelector('strong')?.textContent?.trim()).toBe('Barbs');
    expect(rows[0]?.querySelector('small')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'From: Barbed Cloak, Barbed Ring'
    );
  });

  it('shows an empty state when no passive abilities are active', () => {
    startBasicCombat();

    const passiveSection = Array.from(
      host().querySelectorAll<HTMLElement>('.action-stack section')
    ).find((section) => section.querySelector('h3')?.textContent?.trim() === 'Passive ability');

    if (!passiveSection) {
      fail('Expected the Passive ability section to render.');
      return;
    }

    expect(passiveSection.textContent).toContain('No active passive abilities.');
  });

  it('groups ordinary abilities across career, equipment, and backpack origins', () => {
    expect(heroStore.setCareer({ name: 'Scout', abilityIds: ['dodge'] })).toBeTrue();
    expect(
      heroStore.saveEquippedItem('main-hand', {
        name: 'Dodge Ring',
        grantedAbilityIds: ['dodge']
      })
    ).toBeTrue();
    expect(
      heroStore.addBackpackItem({
        name: 'Dodge Manual',
        kind: 'misc',
        grantedAbilityIds: ['dodge']
      })
    ).toBeTrue();
    startBasicCombat();

    const dodge = findAbilityCheckbox('Dodge', 'Scout, Dodge Ring, Dodge Manual');

    expect(
      Array.from(host().querySelectorAll<HTMLInputElement>('input[type="checkbox"]')).filter(
        (candidate) =>
          candidate.closest('label')?.querySelector('strong')?.textContent?.trim() === 'Dodge'
      )
    ).toHaveSize(1);

    setAbilityCheckbox(dodge, true);

    expect(dodge.checked).toBeTrue();
  });

  it('renders full ability reminder rules with linked ability tooltips', () => {
    heroStore.saveEquippedItem('main-hand', {
      name: 'Vanish Cloak',
      grantedAbilityIds: ['vanish']
    });
    startBasicCombat();

    const vanishCard = findAbilityReminderCard('Vanish');
    const rule = vanishCard.querySelector<HTMLElement>('.ability-rule');

    if (!rule) {
      fail('Expected Vanish rule text to render.');
      return;
    }

    expect(visibleAbilityRuleText(rule)).toBe(
      '(see Dodge). Use vanish to turn invisible for several seconds, avoiding your opponent’s damage for one round. You can only use vanish once per combat.'
    );

    const linkedAbility = rule.querySelector<HTMLElement>('.ability-rule-link');
    const tooltipId = linkedAbility?.getAttribute('aria-describedby');

    if (!tooltipId) {
      fail('Expected linked ability tooltip id to render.');
      return;
    }

    const tooltip = Array.from(vanishCard.querySelectorAll<HTMLElement>('[role="tooltip"]')).find(
      (candidate) => candidate.id === tooltipId
    );

    expect(linkedAbility?.textContent).toContain('Dodge');
    expect(linkedAbility?.getAttribute('tabindex')).toBe('0');
    expect(tooltip?.id).toBe(tooltipId);
    expect(tooltip?.textContent?.trim()).toBe(
      'Use this ability when you have lost a combat round, to avoid taking damage from your opponent’s damage score.'
    );
  });

  it('resolves a base round and renders the log summary', () => {
    combat.startCombat({
      name: 'Bandit',
      health: 10,
      speed: 0,
      brawn: 0,
      magic: 0,
      armour: 0,
      customRules: ''
    });

    combat.rollRound({
      heroSpeedDice: [6, 6],
      opponentSpeedDice: [1, 1],
      damageDie: 5
    });
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('Round 1: hero wins');
    expect(text).toContain('Hero speed 6 + 6');
    expect(text).toContain('Combat Log');
  });

  it('renders Undo last round under Resolve base round only while a combat exists', () => {
    expect(queryButton('Undo last round')).toBeNull();

    startBasicCombat();
    const undoButton = findButton('Undo last round');

    expect(findButton('Resolve base round').nextElementSibling).toBe(undoButton);
    expect(undoButton.disabled).toBeTrue();
  });

  it('enables Undo last round after a resolved round and restores the round when clicked', () => {
    mockRolls(6, 6, 1, 1, 5);
    startBasicCombat();
    findButton('Roll hero speed dice').click();
    findButton('Roll opponent speed dice').click();
    findButton('Roll damage die').click();
    fixture.detectChanges();
    findButton('Resolve base round').click();
    fixture.detectChanges();

    const undoButton = findButton('Undo last round');

    expect(undoButton.disabled).toBeFalse();
    expect(roundHeading()).toBe('Round 2');
    expect(findInput('Opponent current health').value).toBe('5');

    undoButton.click();
    fixture.detectChanges();

    expect(roundHeading()).toBe('Round 1');
    expect(findInput('Opponent current health').value).toBe('10');
    expect(host().textContent).not.toContain('Round 1: hero wins');
    expect(findButton('Undo last round').disabled).toBeTrue();
  });

  it('keeps Undo last round enabled after hero victory and reopens combat', () => {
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
    fixture.detectChanges();

    expect(roundHeading()).toBe('Hero victory');
    expect(findButton('Resolve base round').disabled).toBeTrue();
    expect(findButton('Undo last round').disabled).toBeFalse();

    findButton('Undo last round').click();
    fixture.detectChanges();

    expect(roundHeading()).toBe('Round 1');
    expect(findInput('Opponent current health').value).toBe('4');
    expect(findButton('Roll hero speed dice').disabled).toBeFalse();
  });

  it('keeps Undo last round enabled after opponent victory and reopens combat', () => {
    heroStore.adjustCombatHealth(-25);
    combat.startCombat({
      name: 'Ogre',
      health: 10,
      speed: 0,
      brawn: 5,
      magic: 0,
      armour: 0,
      customRules: ''
    });
    combat.rollRound({
      heroSpeedDice: [1, 1],
      opponentSpeedDice: [6, 6],
      damageDie: 3
    });
    fixture.detectChanges();

    expect(roundHeading()).toBe('Opponent victory');
    expect(findButton('Undo last round').disabled).toBeFalse();

    findButton('Undo last round').click();
    fixture.detectChanges();

    expect(roundHeading()).toBe('Round 1');
    expect(findInput('Hero current health').value).toBe('5');
    expect(findButton('Roll hero speed dice').disabled).toBeFalse();
  });

  it('clears undo history when combat ends', () => {
    startBasicCombat();
    combat.rollRound({
      heroSpeedDice: [6, 6],
      opponentSpeedDice: [1, 1],
      damageDie: 2
    });
    fixture.detectChanges();

    expect(findButton('Undo last round').disabled).toBeFalse();

    component['endCombat']();
    fixture.detectChanges();

    expect(queryButton('Undo last round')).toBeNull();

    startBasicCombat();

    expect(findButton('Undo last round').disabled).toBeTrue();
  });
});
