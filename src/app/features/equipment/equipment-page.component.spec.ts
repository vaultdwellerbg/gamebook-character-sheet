import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EquipmentPageComponent } from './equipment-page.component';

describe('EquipmentPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<EquipmentPageComponent>;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [EquipmentPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EquipmentPageComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
  });

  it('renders equipment slots with seeded values', () => {
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('main hand');
    expect(text).toContain('Iron Sword');
    expect(text).toContain('Empty slot');
  });
});
