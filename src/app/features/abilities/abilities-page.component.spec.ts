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
    component['store'].updatePath('mage');
    component['store'].updateCareer('battle-mage');
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('From: Battle Mage career');
    expect(text).not.toContain('Requirements:');
  });
});
