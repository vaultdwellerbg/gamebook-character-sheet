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
});
