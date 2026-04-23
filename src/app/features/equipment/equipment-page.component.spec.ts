import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EquipmentPageComponent } from './equipment-page.component';
import { HeroStoreService } from '../../core/services/hero-store.service';

describe('EquipmentPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<EquipmentPageComponent>;
  let store: HeroStoreService;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [EquipmentPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EquipmentPageComponent);
    store = TestBed.inject(HeroStoreService);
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

  it('shows socket bonus controls for equipped items', () => {
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Socket bonuses');
    expect(text).toContain('Attach bonus');
    expect(text).toContain('No runes, glyphs, or dyes attached yet.');
  });

  it('updates the rendered item after attaching a socket bonus', () => {
    store.attachSocketBonus('main-hand', 'swift-rune');
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Rune of Swiftness');
    expect(text).toContain('speed +1');
  });
});
