import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AbilitiesPageComponent } from './abilities-page.component';

describe('AbilitiesPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<AbilitiesPageComponent>;
  let component: AbilitiesPageComponent;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [AbilitiesPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(AbilitiesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
  });

  function setHeroAbilitySearch(value: string): string[] {
    const element = fixture.nativeElement as HTMLElement;
    const searchInput = element.querySelector(
      'input[aria-label="Search hero abilities"]'
    ) as HTMLInputElement;
    searchInput.value = value;
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    return Array.from(element.querySelectorAll<HTMLElement>('.hero-ability-suggestion strong')).map(
      (node) => node.textContent?.trim() ?? ''
    );
  }

  it('renders glossary heading and loaded ability count', () => {
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Browse Glossary');
    expect(component['filteredAbilities']().length).toBeGreaterThan(100);
  });

  it('filters abilities by search term', () => {
    const searchInput = fixture.nativeElement.querySelector(
      'input[type="search"]'
    ) as HTMLInputElement;
    searchInput.value = 'backstab';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const filteredIds = component['filteredAbilities']().map((ability) => ability.id);

    expect(filteredIds.length).toBeGreaterThan(0);
    expect(filteredIds).toContain('backstab');
  });

  it('filters abilities by type', () => {
    const typeSelect = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    typeSelect.value = 'set';
    typeSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const filtered = component['filteredAbilities']();

    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((ability) => ability.type === 'set')).toBeTrue();
  });

  it('shows active ability origins instead of glossary source labels', () => {
    component['store'].setCareer({ name: 'Battle Mage', abilityIds: ['heal'] });
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('From: Battle Mage career');
    expect(text).not.toContain('Requirements:');
  });

  it('adds and removes a hero ability from the glossary picker', () => {
    const searchInput = fixture.nativeElement.querySelector(
      'input[aria-label="Search hero abilities"]'
    ) as HTMLInputElement;

    searchInput.value = 'prophecy';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const addButton = fixture.nativeElement.querySelector(
      'button[aria-label="Add Prophecy as hero ability"]'
    ) as HTMLButtonElement | null;

    expect(addButton).not.toBeNull();
    addButton?.click();
    fixture.detectChanges();

    expect(component['store'].hero().abilities.heroAbilityIds).toEqual(['prophecy']);
    expect(fixture.nativeElement.textContent).toContain('From: Hero');

    searchInput.value = 'prophecy';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('button[aria-label="Add Prophecy as hero ability"]')
    ).toBeNull();

    const removeButton = fixture.nativeElement.querySelector(
      'button[aria-label="Remove Prophecy hero ability"]'
    ) as HTMLButtonElement | null;

    expect(removeButton).not.toBeNull();
    removeButton?.click();
    fixture.detectChanges();

    expect(component['store'].hero().abilities.heroAbilityIds).toEqual([]);
    expect(fixture.nativeElement.textContent).not.toContain('From: Hero');
  });

  it('shows an empty hero ability state before any abilities are selected', () => {
    expect(fixture.nativeElement.textContent).toContain('No hero abilities added.');
  });

  it('searches hero abilities by name, ranks matches, and limits suggestions', () => {
    expect(setHeroAbilitySearch('lost a combat round')).toEqual([]);

    expect(setHeroAbilitySearch('heal').slice(0, 2)).toEqual(['Heal', 'Greater heal']);
    expect(setHeroAbilitySearch('focus').slice(0, 2)).toEqual(['Focus', 'Focused strike']);

    const suggestions = setHeroAbilitySearch('a');

    expect(suggestions).toHaveSize(6);
    expect(suggestions.every((name) => name.toLowerCase().includes('a'))).toBeTrue();
  });

  it('normalizes hero ability search case and surrounding whitespace', () => {
    expect(setHeroAbilitySearch('  PrOpHeCy  ')).toContain('Prophecy');
  });

  it('groups a hero ability with another active origin in the sheet', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(component['store'].addHeroAbility('dodge')).toBeTrue();
    expect(
      component['store'].saveEquippedItem('main-hand', {
        name: 'Dodge Ring',
        grantedAbilityIds: ['dodge']
      })
    ).toBeTrue();
    fixture.detectChanges();

    const dodgeCard = Array.from(element.querySelectorAll<HTMLElement>('.ability-card')).find(
      (card) => card.querySelector('strong')?.textContent?.trim() === 'Dodge'
    );

    expect(dodgeCard?.textContent).toContain('From: Hero, Dodge Ring');
  });

  it('shows backpack item active ability origins', () => {
    component['store'].addBackpackItem({
      name: 'Field Manual',
      kind: 'misc',
      charges: 1,
      grantedAbilityIds: ['heal']
    });
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Heal');
    expect(text).toContain('From: Field Manual in backpack');
  });

  it('does not show the career name when no career abilities are attached', () => {
    component['store'].setCareer({ name: 'Silent Cartographer', abilityIds: [] });
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(text).not.toContain('Silent Cartographer');
    expect(text).toContain('Set a career and attach abilities to activate career abilities.');
  });
});
