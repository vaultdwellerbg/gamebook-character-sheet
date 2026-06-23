import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CharacterPageComponent } from './character-page.component';
import { HeroStoreService } from '../../core/services/hero-store.service';

describe('CharacterPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<CharacterPageComponent>;
  let component: CharacterPageComponent;
  let store: HeroStoreService;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [CharacterPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(CharacterPageComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(HeroStoreService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
  });

  it('renders a career summary instead of a career dropdown', () => {
    const pathCard = getPageCard('Path & Career');

    expect(pathCard.textContent).toContain('No career set');
    expect(hasButton(pathCard, 'Set career')).toBeTrue();
    expect(pathCard.querySelectorAll('select').length).toBe(1);
  });

  it('renders the hero name textbox in the path and career card', () => {
    const input = getNameInput();

    expect(input.value).toBe('');
    expect(getPageCard('Path & Career').textContent).toContain('Name');
  });

  it('updates the hero name immediately from the textbox', () => {
    const input = getNameInput();

    input.value = 'Mira Vale';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(store.hero().name).toBe('Mira Vale');
    expect(getNameInput().value).toBe('Mira Vale');
  });

  it('allows clearing the hero name from the textbox', () => {
    const input = getNameInput();

    input.value = '';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(store.hero().name).toBe('');
    expect(getNameInput().value).toBe('');
  });

  it('updates the path without clearing a career', () => {
    expect(store.setCareer({ name: 'Thief', abilityIds: ['backstab', 'feint'] })).toBeTrue();
    fixture.detectChanges();

    const pathSelect = fixture.nativeElement.querySelectorAll('select')[0] as HTMLSelectElement;
    pathSelect.value = 'mage';
    pathSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(store.hero().path).toBe('mage');
    expect(store.currentCareer()?.name).toBe('Thief');
    expect(getPageCard('Path & Career').textContent).toContain('Thief');
  });

  it('opens the career dialog and saves a career', () => {
    getButton(getPageCard('Path & Career'), 'Set career').click();
    fixture.detectChanges();

    const dialog = getDialog();
    const nameInput = dialog.querySelector('input[placeholder="Career name"]') as HTMLInputElement;
    const searchInput = dialog.querySelector('input[type="search"]') as HTMLInputElement;

    nameInput.value = '  Field Medic  ';
    nameInput.dispatchEvent(new Event('input'));
    searchInput.value = 'heal';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    getSuggestionButton(dialog, 'Heal').click();
    fixture.detectChanges();

    getButton(dialog, 'Save career').click();
    fixture.detectChanges();

    expect(store.hero().career).toEqual({ name: 'Field Medic', abilityIds: ['heal'] });
    expect(getPageCard('Path & Career').textContent).toContain('Field Medic');
    expect(fixture.nativeElement.querySelector('.dialog-card')).toBeNull();
  });

  it('clears the career through the dialog', () => {
    expect(store.setCareer({ name: 'Field Medic', abilityIds: ['heal'] })).toBeTrue();
    fixture.detectChanges();

    getButton(getPageCard('Path & Career'), 'Set career').click();
    fixture.detectChanges();

    getButton(getDialog(), 'Clear career').click();
    fixture.detectChanges();

    expect(store.hero().career).toBeUndefined();
    expect(store.currentCareerAbilities()).toEqual([]);
    expect(getPageCard('Path & Career').textContent).toContain('No career set');
  });

  it('updates attributes through store actions', () => {
    const before = store.hero().attributes.brawn;
    store.adjustAttribute('brawn', 1);
    fixture.detectChanges();

    expect(store.hero().attributes.brawn).toBe(before + 1);
    expect(component['store'].hero().attributes.brawn).toBe(before + 1);
  });

  it('renders total attributes instead of base-only values', () => {
    equipBrawnCharm();
    fixture.detectChanges();

    const brawnCard = getAttributeCard('Brawn');

    expect(brawnCard.querySelector('strong')?.textContent?.trim()).toBe('1');
  });

  it('shows the bonus hint as a tooltip on the attribute summary', () => {
    equipBrawnCharm();
    fixture.detectChanges();

    const brawnCard = getAttributeCard('Brawn');
    const summary = brawnCard.querySelector('.attribute-summary') as HTMLElement | null;
    const tooltip = brawnCard.querySelector('[role="tooltip"]') as HTMLElement | null;

    expect(summary?.getAttribute('tabindex')).toBe('0');
    expect(summary?.getAttribute('aria-describedby')).toBe('brawn-bonus-tooltip');
    expect(tooltip?.id).toBe('brawn-bonus-tooltip');
    expect(tooltip?.textContent?.trim()).toBe('0 base + 1 bonus');
  });

  it('disables decrementing at the bonus-backed attribute floor', () => {
    equipBrawnCharm();
    fixture.detectChanges();

    const brawnCard = getAttributeCard('Brawn');
    const decrementButton = brawnCard.querySelector('button') as HTMLButtonElement | null;

    expect(decrementButton?.disabled).toBeTrue();
  });

  it('renders maximum health controls without current health controls', () => {
    const maximumHealthCard = getMaximumHealthCard();

    expect(maximumHealthCard.textContent).toContain('Maximum Health');
    expect(maximumHealthCard.querySelector('strong')?.textContent?.trim()).toBe('30');
    expect(maximumHealthCard.textContent).not.toContain('30/30');
    expect(hasButton(maximumHealthCard, 'Decrease maximum health')).toBeTrue();
    expect(hasButton(maximumHealthCard, 'Increase maximum health')).toBeTrue();
  });

  it('adjusts maximum health without changing current health', () => {
    expect(store.adjustCombatHealth(-5)).toBeTrue();

    getButton(getMaximumHealthCard(), 'Increase maximum health').click();
    fixture.detectChanges();

    expect(store.hero().attributes.health).toEqual({ current: 25, max: 31 });
    expect(getMaximumHealthCard().querySelector('strong')?.textContent?.trim()).toBe('31');
  });

  it('renders the current gold counter value', () => {
    const goldCard = getGoldCard();

    expect(goldCard.querySelector('strong')?.textContent?.trim()).toBe('0');
  });

  it('does not render gold increment or decrement controls', () => {
    const goldCard = getGoldCard();

    expect(goldCard.querySelector('[aria-label="Increase gold"]')).toBeNull();
    expect(goldCard.querySelector('[aria-label="Decrease gold"]')).toBeNull();
  });

  it('keeps the gold input accessible without a visible label', () => {
    const input = getGoldInput();
    const goldText = getGoldCard().textContent ?? '';
    const visibleSetGoldMatches = goldText.match(/Set gold/g) ?? [];

    expect(input.getAttribute('aria-label')).toBe('Set gold');
    expect(visibleSetGoldMatches.length).toBe(1);
  });

  it('sets gold directly from the manual input', () => {
    const goldCard = getGoldCard();
    const input = getGoldInput();

    input.value = '25';
    input.dispatchEvent(new Event('input'));

    expect(store.hero().gold).toBe(0);

    getButton(goldCard, 'Set gold').click();
    fixture.detectChanges();

    expect(store.hero().gold).toBe(25);
    expect(getGoldCard().querySelector('strong')?.textContent?.trim()).toBe('25');
  });

  it('sets gold when pressing Enter in the manual input', () => {
    const input = getGoldInput();

    input.value = '31';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));
    fixture.detectChanges();

    expect(store.hero().gold).toBe(31);
    expect(getGoldCard().querySelector('strong')?.textContent?.trim()).toBe('31');
  });

  it('resets empty gold input without changing the stored gold', () => {
    const historyCount = store.hero().history.length;
    const input = submitGoldInput('');

    expect(store.hero().gold).toBe(0);
    expect(store.hero().history.length).toBe(historyCount);
    expect(input.value).toBe('0');
    expect(getGoldCard().querySelector('strong')?.textContent?.trim()).toBe('0');
  });

  it('resets invalid gold input without changing the stored gold', () => {
    const historyCount = store.hero().history.length;
    const input = submitGoldInput('not-a-number');

    expect(store.hero().gold).toBe(0);
    expect(store.hero().history.length).toBe(historyCount);
    expect(input.value).toBe('0');
    expect(getGoldCard().querySelector('strong')?.textContent?.trim()).toBe('0');
  });

  it('truncates decimal gold input from the character page', () => {
    const input = submitGoldInput('19.75');

    expect(store.hero().gold).toBe(19);
    expect(input.value).toBe('19');
    expect(getGoldCard().querySelector('strong')?.textContent?.trim()).toBe('19');
  });

  it('floors negative gold input from the character page', () => {
    const input = submitGoldInput('-5');

    expect(store.hero().gold).toBe(0);
    expect(input.value).toBe('0');
    expect(getGoldCard().querySelector('strong')?.textContent?.trim()).toBe('0');
  });

  it('does not add history when setting gold to its current value', () => {
    const historyCount = store.hero().history.length;

    submitGoldInput('0');

    expect(store.hero().gold).toBe(0);
    expect(store.hero().history.length).toBe(historyCount);
    expect(getGoldCard().querySelector('strong')?.textContent?.trim()).toBe('0');
  });

  it('renders code words and notes cards', () => {
    const text = fixture.nativeElement.textContent as string;
    const codeWordField = getCodeWordsCard().querySelector(
      '.code-word-field'
    ) as HTMLElement | null;
    const input = getCodeWordInput();

    expect(text).toContain('Code Words');
    expect(text).not.toContain('No code words recorded yet.');
    expect(codeWordField?.getAttribute('role')).toBe('group');
    expect(codeWordField?.getAttribute('aria-label')).toBe('Code words');
    expect(input.getAttribute('aria-label')).toBe('New code word');
    expect(input.placeholder).toBe('New code word...');
    expect(hasButton(getCodeWordsCard(), 'Add code word')).toBeFalse();
    expect(text).toContain('Notes');
    expect(getNotesTextarea().placeholder).toBe('Track story clues, reminders, or quest notes.');
  });

  it('adds a trimmed code word from the chip input and clears the input', () => {
    const input = getCodeWordInput();

    input.value = '  Dragon  ';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(store.hero().codeWords).toEqual(['Dragon']);
    expect(getCodeWordsCard().textContent).toContain('Dragon');
    expect(input.value).toBe('');
  });

  it('adds a code word when pressing Enter', () => {
    const input = getCodeWordInput();

    input.value = 'Citadel';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(store.hero().codeWords).toEqual(['Citadel']);
    expect(getCodeWordsCard().textContent).toContain('Citadel');
  });

  it('prevents duplicate code words case-insensitively', () => {
    const input = getCodeWordInput();

    expect(store.addCodeWord('Dragon')).toBeTrue();
    fixture.detectChanges();

    input.value = 'dragon';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(store.hero().codeWords).toEqual(['Dragon']);
    expect(getCodeWordsCard().querySelectorAll('.code-word-chip').length).toBe(1);
    expect(input.value).toBe('dragon');
  });

  it('ignores whitespace-only code words from the chip input', () => {
    const historyCount = store.hero().history.length;
    const input = getCodeWordInput();

    input.value = '   ';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(store.hero().codeWords).toEqual([]);
    expect(store.hero().history.length).toBe(historyCount);
    expect(getCodeWordsCard().querySelectorAll('.code-word-chip').length).toBe(0);
    expect(input.value).toBe('   ');
  });

  it('removes a code word from the card', () => {
    expect(store.addCodeWord('Dragon')).toBeTrue();
    fixture.detectChanges();

    getButton(getCodeWordsCard(), 'Remove code word Dragon').click();
    fixture.detectChanges();

    expect(store.hero().codeWords).toEqual([]);
    expect(getCodeWordsCard().querySelectorAll('.code-word-chip').length).toBe(0);
    expect(getCodeWordInput().placeholder).toBe('New code word...');
  });

  it('updates notes from the textarea and preserves multiline text', () => {
    const textarea = getNotesTextarea();

    textarea.value = 'First clue\nSecond clue  ';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(store.hero().notes).toBe('First clue\nSecond clue  ');
    expect(getNotesTextarea().value).toBe('First clue\nSecond clue  ');
  });

  function getAttributeCard(label: string): HTMLElement {
    const cards = Array.from(
      fixture.nativeElement.querySelectorAll('.attributes article')
    ) as HTMLElement[];
    const card = cards.find((candidate) => candidate.textContent?.includes(label));

    if (!card) {
      throw new Error(`Expected ${label} attribute card to render.`);
    }

    return card;
  }

  function equipBrawnCharm(): void {
    expect(
      store.saveEquippedItem('main-hand', {
        name: 'Brawn Charm',
        bonuses: { brawn: 1 },
        grantedAbilityIds: []
      })
    ).toBeTrue();
  }

  function getPageCard(label: string): HTMLElement {
    const cards = Array.from(
      fixture.nativeElement.querySelectorAll('.page-grid > .card')
    ) as HTMLElement[];
    const card = cards.find((candidate) => candidate.textContent?.includes(label));

    if (!card) {
      throw new Error(`Expected ${label} card to render.`);
    }

    return card;
  }

  function getGoldCard(): HTMLElement {
    return getAttributeCard('Gold');
  }

  function getMaximumHealthCard(): HTMLElement {
    return getAttributeCard('Maximum Health');
  }

  function getNameInput(): HTMLInputElement {
    const input = getPageCard('Path & Career').querySelector('input[type="text"]');

    if (!(input instanceof HTMLInputElement)) {
      throw new Error('Expected the hero name input to render.');
    }

    return input;
  }

  function getCodeWordsCard(): HTMLElement {
    return getPageCard('Code Words');
  }

  function getCodeWordInput(): HTMLInputElement {
    const input = getCodeWordsCard().querySelector('input');

    if (!(input instanceof HTMLInputElement)) {
      throw new Error('Expected the code word input to render.');
    }

    return input;
  }

  function getNotesTextarea(): HTMLTextAreaElement {
    const textarea = getPageCard('Notes').querySelector('textarea');

    if (!(textarea instanceof HTMLTextAreaElement)) {
      throw new Error('Expected the notes textarea to render.');
    }

    return textarea;
  }

  function getDialog(): HTMLElement {
    const dialog = fixture.nativeElement.querySelector('.dialog-card');

    if (!(dialog instanceof HTMLElement)) {
      throw new Error('Expected the career dialog to render.');
    }

    return dialog;
  }

  function getSuggestionButton(dialog: HTMLElement, abilityName: string): HTMLButtonElement {
    const button = Array.from(dialog.querySelectorAll('.suggestion-button')).find((candidate) =>
      candidate.textContent?.includes(abilityName)
    );

    if (!(button instanceof HTMLButtonElement)) {
      throw new Error(`Expected ${abilityName} suggestion to render.`);
    }

    return button;
  }

  function getGoldInput(): HTMLInputElement {
    const input = getGoldCard().querySelector('input[aria-label="Set gold"]');

    if (!(input instanceof HTMLInputElement)) {
      throw new Error('Expected the set gold input to render.');
    }

    return input;
  }

  function getButton(card: HTMLElement, accessibleName: string): HTMLButtonElement {
    const button = Array.from(card.querySelectorAll('button')).find(
      (candidate) =>
        candidate.getAttribute('aria-label') === accessibleName ||
        candidate.textContent?.trim() === accessibleName
    );

    if (!(button instanceof HTMLButtonElement)) {
      throw new Error(`Expected ${accessibleName} button to render.`);
    }

    return button;
  }

  function hasButton(card: HTMLElement, accessibleName: string): boolean {
    return Array.from(card.querySelectorAll('button')).some(
      (candidate) =>
        candidate.getAttribute('aria-label') === accessibleName ||
        candidate.textContent?.trim() === accessibleName
    );
  }

  function submitGoldInput(value: string): HTMLInputElement {
    const input = getGoldInput();

    input.value = value;
    input.dispatchEvent(new Event('input'));
    getButton(getGoldCard(), 'Set gold').click();
    fixture.detectChanges();

    return input;
  }
});
