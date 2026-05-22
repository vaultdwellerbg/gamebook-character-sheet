import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EquipmentPageComponent } from './equipment-page.component';
import { HeroStoreService } from '../../core/services/hero-store.service';

describe('EquipmentPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<EquipmentPageComponent>;
  let component: EquipmentPageComponent;
  let store: HeroStoreService;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [EquipmentPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EquipmentPageComponent);
    component = fixture.componentInstance;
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
    expect(text).toContain('Edit item');
    expect(text).toContain('Unequip');
  });

  it('updates the rendered item after attaching a socket bonus', () => {
    store.attachSocketBonus('main-hand', 'swift-rune');
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Rune of Swiftness');
    expect(text).toContain('speed +1');
  });

  it('re-renders when a different equipment item is equipped', () => {
    store.saveEquippedItem('main-hand', {
      name: 'Oak Wand',
      bonuses: { magic: 1 },
      grantedAbilityIds: ['heal']
    });
    fixture.detectChanges();

    const nativeElement = fixture.nativeElement as HTMLElement;
    const mainHandCard = Array.from(nativeElement.querySelectorAll('.slot-card')).find((card) =>
      card.textContent?.includes('main hand')
    );
    const text = mainHandCard?.textContent ?? '';

    expect(text).toContain('Oak Wand');
    expect(text).toContain('ability heal');
    expect(text).not.toContain('Bonuses: brawn +1, ability bleed');
  });

  it('uses the component actions to replace and unequip an item', () => {
    component['openItemDialog']('main-hand');
    component['saveItem']({
      name: 'Oak Wand',
      bonuses: { magic: 1 },
      grantedAbilityIds: ['heal']
    });
    fixture.detectChanges();

    expect(store.hero().equipment.slots['main-hand']?.name).toBe('Oak Wand');
    expect(component['editingSlot']()).toBeNull();

    component['unequipItem']('main-hand');
    fixture.detectChanges();

    expect(store.hero().equipment.slots['main-hand']).toBeNull();
  });

  it('opens and closes the item dialog for a slot', () => {
    component['openItemDialog']('head');
    fixture.detectChanges();

    expect(component['activeSlot']()?.key).toBe('head');

    component['closeItemDialog']();

    expect(component['activeSlot']()).toBeNull();
  });

  it('updates the selected socket bonus through the DOM select and attach button', () => {
    const nativeElement = fixture.nativeElement as HTMLElement;
    const mainHandCard = Array.from(nativeElement.querySelectorAll('.slot-card')).find((card) =>
      card.textContent?.includes('main hand')
    ) as HTMLElement;
    const bonusSelect = mainHandCard.querySelector('select') as HTMLSelectElement;
    const attachButton = Array.from(mainHandCard.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Attach bonus')
    ) as HTMLButtonElement;

    bonusSelect.value = 'blood-mark';
    bonusSelect.dispatchEvent(new Event('change'));
    attachButton.click();
    fixture.detectChanges();

    expect(
      store.hero().equipment.slots['main-hand']?.socketBonuses?.map((bonus) => bonus.id)
    ).toContain('blood-mark');
  });

  it('uses the component actions to attach and remove socket bonuses', () => {
    component['updateSelection']('main-hand', 'blood-mark');
    component['attachSelectedBonus']('main-hand');
    fixture.detectChanges();

    expect(
      store.hero().equipment.slots['main-hand']?.socketBonuses?.map((bonus) => bonus.id)
    ).toContain('blood-mark');

    component['removeBonus']('main-hand', 'blood-mark');
    fixture.detectChanges();

    expect(
      store.hero().equipment.slots['main-hand']?.socketBonuses?.map((bonus) => bonus.id)
    ).not.toContain('blood-mark');
  });
});
