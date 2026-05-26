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
});
