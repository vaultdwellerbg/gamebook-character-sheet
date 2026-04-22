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
    component['searchTerm'].set('backstab');
    fixture.detectChanges();

    const filteredIds = component['filteredAbilities']().map((ability) => ability.id);

    expect(filteredIds.length).toBeGreaterThan(0);
    expect(filteredIds).toContain('backstab');
  });
});
