import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EQUIPMENT_SLOT_DEFINITIONS } from '../../core/models/equipment-slots';
import { EquippedItem, ItemBonus } from '../../core/models/hero.models';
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

  it('renders equipment slots with blank values', () => {
    const labels = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.slot-name')
    ).map((slotName) => slotName.textContent?.trim());
    const text = fixture.nativeElement.textContent as string;

    expect(labels).toEqual(EQUIPMENT_SLOT_DEFINITIONS.map((slot) => slot.label));
    expect(labels.filter((label) => label === 'ring').length).toBe(2);
    expect(text).toContain('main hand');
    expect(text).toContain('Empty slot');
    expect(text).toContain('Add item');
  });

  it('keeps the socket bonus panel in the template but hidden for equipped items', () => {
    equipIronSword();
    fixture.detectChanges();

    const nativeElement = fixture.nativeElement as HTMLElement;
    const text = nativeElement.textContent ?? '';
    const socketPanel = nativeElement.querySelector('.socket-panel') as HTMLElement | null;

    expect(socketPanel).not.toBeNull();
    expect(socketPanel?.hidden).toBeTrue();
    expect(socketPanel?.textContent).toContain('Socket bonuses');
    expect(socketPanel?.textContent).toContain('No runes, glyphs, or dyes attached yet.');
    expect(text).toContain('Edit item');
    expect(text).toContain('Unequip');
  });

  it('keeps socket bonuses in the item summary when they already exist', () => {
    importHeroWithEquipmentItem({
      ...createIronSword(),
      socketBonuses: [createSwiftRune()]
    });
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Socket bonuses');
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

  it('stashes an equipped item through the component action', () => {
    equipIronSword();
    fixture.detectChanges();

    component['stashItem']('main-hand');
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(store.hero().equipment.slots['main-hand']).toBeNull();
    expect(store.hero().stash[0]?.item.name).toBe('Iron Sword');
    expect(text).toContain('Item stored in the safe house.');
  });

  it('disables equipment stash actions when the safe house is full', () => {
    equipIronSword();
    store.stashEquipmentItem('main-hand');

    for (const name of ['Flask of Healing', 'Map Fragment', 'Smoke Bomb']) {
      store.addBackpackItem({ name, kind: 'misc', grantedAbilityIds: [] });
    }

    for (const item of [...store.hero().backpack]) {
      store.stashBackpackItem(item.id);
    }

    store.saveEquippedItem('head', {
      name: 'Scout Hood',
      bonuses: { speed: 1 },
      grantedAbilityIds: []
    });
    fixture.detectChanges();

    const nativeElement = fixture.nativeElement as HTMLElement;
    const stashButton = nativeElement.querySelector(
      'button[aria-label="Stash item from head"]'
    ) as HTMLButtonElement | null;

    expect(store.stashSlotsRemaining()).toBe(0);
    expect(stashButton?.disabled).toBeTrue();
    expect(nativeElement.textContent).toContain('Safe house is full.');
  });

  it('opens and closes the item dialog for a slot', () => {
    component['openItemDialog']('head');
    fixture.detectChanges();

    expect(component['activeSlot']()?.key).toBe('head');

    component['closeItemDialog']();

    expect(component['activeSlot']()).toBeNull();
  });

  it('does not render socket attach controls while no predefined socket bonuses exist', () => {
    equipIronSword();
    fixture.detectChanges();

    const nativeElement = fixture.nativeElement as HTMLElement;
    const mainHandCard = Array.from(nativeElement.querySelectorAll('.slot-card')).find((card) =>
      card.textContent?.includes('main hand')
    ) as HTMLElement;

    expect(mainHandCard.querySelector('select')).toBeNull();
    expect(mainHandCard.textContent).not.toContain('Attach bonus');
  });

  it('keeps socket component actions as no-ops without predefined socket bonuses', () => {
    equipIronSword();
    component['updateSelection']('main-hand', 'test-blood-mark');
    component['attachSelectedBonus']('main-hand');
    fixture.detectChanges();

    expect(
      store.hero().equipment.slots['main-hand']?.socketBonuses?.map((bonus) => bonus.id)
    ).toEqual([]);
  });

  function equipIronSword(): void {
    expect(
      store.saveEquippedItem('main-hand', {
        name: 'Iron Sword',
        bonuses: { brawn: 1 },
        grantedAbilityIds: ['bleed']
      })
    ).toBeTrue();
  }

  function createIronSword(): EquippedItem {
    return {
      id: 'iron-sword',
      name: 'Iron Sword',
      slot: 'main-hand',
      bonuses: { brawn: 1 },
      grantedAbilityIds: ['bleed'],
      socketBonuses: []
    };
  }

  function importHeroWithEquipmentItem(item: EquippedItem): void {
    const heroPayload = JSON.parse(store.exportHero()) as Record<string, unknown>;

    heroPayload['equipment'] = {
      slots: {
        ...store.hero().equipment.slots,
        [item.slot]: item
      }
    };

    expect(store.importHero(JSON.stringify(heroPayload)).ok).toBeTrue();
  }

  function createSwiftRune(): ItemBonus {
    return {
      id: 'test-swift-rune',
      kind: 'rune',
      name: 'Rune of Swiftness',
      attributeBonuses: { speed: 1 }
    };
  }
});
