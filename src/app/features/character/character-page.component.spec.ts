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

  it('shows no path careers for traveller', () => {
    const careerSelect = fixture.nativeElement.querySelectorAll('select')[1] as HTMLSelectElement;
    const optionValues = [...careerSelect.options].map((option) => option.textContent?.trim());

    expect(optionValues).toEqual(['No career']);
  });

  it('shows path-specific careers after choosing warrior', () => {
    const pathSelect = fixture.nativeElement.querySelectorAll('select')[0] as HTMLSelectElement;
    pathSelect.value = 'warrior';
    pathSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const careerSelect = fixture.nativeElement.querySelectorAll('select')[1] as HTMLSelectElement;
    const optionValues = [...careerSelect.options].map((option) => option.textContent?.trim());

    expect(optionValues).toContain('Shield Knight');
    expect(optionValues).not.toContain('Thief');
  });

  it('clears the selected career through the DOM select', () => {
    store.updatePath('mage');
    store.updateCareer('battle-mage');
    fixture.detectChanges();

    const careerSelect = fixture.nativeElement.querySelectorAll('select')[1] as HTMLSelectElement;
    careerSelect.value = '';
    careerSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(store.hero().careerId).toBeUndefined();
  });

  it('updates attributes through store actions', () => {
    const before = store.hero().attributes.brawn;
    store.adjustAttribute('brawn', 1);
    fixture.detectChanges();

    expect(store.hero().attributes.brawn).toBe(before + 1);
    expect(component['store'].hero().attributes.brawn).toBe(before + 1);
  });

  it('renders total attributes instead of base-only values', () => {
    const brawnCard = getAttributeCard('Brawn');

    expect(brawnCard.querySelector('strong')?.textContent?.trim()).toBe('1');
  });

  it('shows the bonus hint as a tooltip on the attribute summary', () => {
    const brawnCard = getAttributeCard('Brawn');
    const summary = brawnCard.querySelector('.attribute-summary') as HTMLElement | null;
    const tooltip = brawnCard.querySelector('[role="tooltip"]') as HTMLElement | null;

    expect(summary?.getAttribute('tabindex')).toBe('0');
    expect(summary?.getAttribute('aria-describedby')).toBe('brawn-bonus-tooltip');
    expect(tooltip?.id).toBe('brawn-bonus-tooltip');
    expect(tooltip?.textContent?.trim()).toBe('0 base + 1 bonus');
  });

  it('disables decrementing at the bonus-backed attribute floor', () => {
    const brawnCard = getAttributeCard('Brawn');
    const decrementButton = brawnCard.querySelector('button') as HTMLButtonElement | null;

    expect(decrementButton?.disabled).toBeTrue();
  });

  it('renders the current gold counter value', () => {
    const goldCard = getGoldCard();

    expect(goldCard.querySelector('strong')?.textContent?.trim()).toBe('12');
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

    expect(store.hero().gold).toBe(12);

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

    expect(store.hero().gold).toBe(12);
    expect(store.hero().history.length).toBe(historyCount);
    expect(input.value).toBe('12');
    expect(getGoldCard().querySelector('strong')?.textContent?.trim()).toBe('12');
  });

  it('resets invalid gold input without changing the stored gold', () => {
    const historyCount = store.hero().history.length;
    const input = submitGoldInput('not-a-number');

    expect(store.hero().gold).toBe(12);
    expect(store.hero().history.length).toBe(historyCount);
    expect(input.value).toBe('12');
    expect(getGoldCard().querySelector('strong')?.textContent?.trim()).toBe('12');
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

    submitGoldInput('12');

    expect(store.hero().gold).toBe(12);
    expect(store.hero().history.length).toBe(historyCount);
    expect(getGoldCard().querySelector('strong')?.textContent?.trim()).toBe('12');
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

  function getGoldCard(): HTMLElement {
    return getAttributeCard('Gold');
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

  function submitGoldInput(value: string): HTMLInputElement {
    const input = getGoldInput();

    input.value = value;
    input.dispatchEvent(new Event('input'));
    getButton(getGoldCard(), 'Set gold').click();
    fixture.detectChanges();

    return input;
  }
});
