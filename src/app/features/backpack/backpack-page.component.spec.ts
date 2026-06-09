import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BackpackPageComponent } from './backpack-page.component';
import { HeroStoreService } from '../../core/services/hero-store.service';

describe('BackpackPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<BackpackPageComponent>;
  let component: BackpackPageComponent;
  let store: HeroStoreService;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [BackpackPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(BackpackPageComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(HeroStoreService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
  });

  it('renders five backpack slots and capacity info', () => {
    const nativeElement = fixture.nativeElement as HTMLElement;
    const slots = nativeElement.querySelectorAll('.slot');
    const text = nativeElement.textContent ?? '';

    expect(slots.length).toBe(5);
    expect(text).toContain('slots used');
    expect(text).toContain('slots remaining');
    expect(text).toContain('Add to backpack');
  });

  it('updates the rendered slots after adding and removing backpack items', () => {
    store.addBackpackItem({
      name: 'Smoke Bomb',
      kind: 'consumable',
      charges: 1,
      grantedAbilityIds: []
    });
    fixture.detectChanges();

    let slotTexts = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.slot')
    ).map((slot) => slot.textContent ?? '');
    expect(slotTexts.some((text) => text.includes('Smoke Bomb'))).toBeTrue();

    const itemId = store.hero().backpack.find((item) => item.name === 'Smoke Bomb')?.id;
    if (!itemId) {
      fail('Expected Smoke Bomb to be in the backpack.');
      return;
    }

    store.removeBackpackItem(itemId);
    fixture.detectChanges();

    slotTexts = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.slot')).map(
      (slot) => slot.textContent ?? ''
    );
    expect(slotTexts.some((text) => text.includes('Smoke Bomb'))).toBeFalse();
  });

  it('adds and removes backpack items through the component actions', () => {
    component['openAddDialog']();
    component['saveItem']({
      name: 'Lockpick Case',
      kind: 'misc',
      charges: 3,
      grantedAbilityIds: []
    });
    fixture.detectChanges();

    expect(store.hero().backpack.some((item) => item.name === 'Lockpick Case')).toBeTrue();
    expect(store.hero().backpack.find((item) => item.name === 'Lockpick Case')?.charges).toBe(
      undefined
    );

    const itemId = store.hero().backpack.find((item) => item.name === 'Lockpick Case')?.id;
    if (!itemId) {
      fail('Expected Lockpick Case to be in the backpack.');
      return;
    }

    component['removeItem'](itemId);
    fixture.detectChanges();

    expect(store.hero().backpack.some((item) => item.name === 'Lockpick Case')).toBeFalse();
  });

  it('stashes a backpack item through the component action', () => {
    const item = addBackpackItem('Flask of Healing');

    component['stashItem'](item.id);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(store.hero().backpack.some((candidate) => candidate.id === item.id)).toBeFalse();
    expect(store.hero().stash[0]?.item.name).toBe(item.name);
    expect(text).toContain('Item stored in the safe house.');
  });

  it('renders item actions as accessible icon buttons', () => {
    addBackpackItem('Flask of Healing');
    fixture.detectChanges();

    const nativeElement = fixture.nativeElement as HTMLElement;
    const flaskActions = [
      'Edit backpack item Flask of Healing',
      'Stash backpack item Flask of Healing',
      'Remove backpack item Flask of Healing'
    ];

    flaskActions.forEach((label) => {
      const button = nativeElement.querySelector(
        `button[aria-label="${label}"]`
      ) as HTMLButtonElement | null;

      expect(button).not.toBeNull();
      expect(button?.classList.contains('item-action')).toBeTrue();
      expect(button?.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
      expect(button?.textContent?.trim()).toBe('');
    });
  });

  it('disables backpack stash actions when the safe house is full', () => {
    store.saveEquippedItem('main-hand', {
      name: 'Iron Sword',
      bonuses: { brawn: 1 },
      grantedAbilityIds: ['bleed']
    });
    store.stashEquipmentItem('main-hand');

    for (const name of ['Flask of Healing', 'Map Fragment', 'Smoke Bomb']) {
      const item = addBackpackItem(name);
      store.stashBackpackItem(item.id);
    }

    store.addBackpackItem({ name: 'Lockpick Case', kind: 'misc', grantedAbilityIds: [] });
    fixture.detectChanges();

    const nativeElement = fixture.nativeElement as HTMLElement;
    const stashButton = nativeElement.querySelector(
      'button[aria-label="Stash backpack item Lockpick Case"]'
    ) as HTMLButtonElement | null;

    expect(store.stashSlotsRemaining()).toBe(0);
    expect(stashButton?.disabled).toBeTrue();
    expect(nativeElement.textContent).toContain('Safe house is full.');
  });

  it('disables adding items when the backpack is full', () => {
    store.addBackpackItem({
      name: 'Smoke Bomb',
      kind: 'consumable',
      charges: 1,
      grantedAbilityIds: []
    });
    store.addBackpackItem({
      name: 'Lockpick Case',
      kind: 'misc',
      charges: 3,
      grantedAbilityIds: []
    });
    store.addBackpackItem({
      name: 'Reserve Flask',
      kind: 'consumable',
      charges: 1,
      grantedAbilityIds: []
    });
    store.addBackpackItem({
      name: 'Torch Kit',
      kind: 'misc',
      charges: 2,
      grantedAbilityIds: []
    });
    store.addBackpackItem({
      name: 'Field Rations',
      kind: 'consumable',
      charges: 1,
      grantedAbilityIds: []
    });
    fixture.detectChanges();

    expect(store.backpackSlotsRemaining()).toBe(0);

    const beforeCount = store.hero().backpack.length;
    component['openAddDialog']();
    component['saveItem']({ name: 'Map Fragment', kind: 'quest', grantedAbilityIds: [] });

    expect(store.hero().backpack.length).toBe(beforeCount);
  });

  it('opens edit mode and updates a backpack item through the dialog flow', () => {
    const itemId = addBackpackItem('Flask of Healing').id;

    component['openEditDialog'](itemId);
    component['saveItem']({
      name: 'Flask of Healing',
      kind: 'consumable',
      charges: 0,
      grantedAbilityIds: ['heal'],
      notes: 'Empty'
    });

    expect(store.hero().backpack[0].charges).toBe(0);
    expect(store.hero().backpack[0].grantedAbilityIds).toEqual(['heal']);
    expect(store.hero().backpack[0].notes).toBe('Empty');
    expect(component['editingItem']()).toBeNull();
  });

  it('renders attached backpack abilities by name', () => {
    expect(
      store.addBackpackItem({
        name: 'Field Manual',
        kind: 'misc',
        charges: 1,
        grantedAbilityIds: ['heal']
      })
    ).toBeTrue();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Field Manual');
    expect(text).toContain('abilities: Heal');
    expect(text).not.toContain('misc · 1 use');
  });

  function addBackpackItem(name: string) {
    expect(
      store.addBackpackItem({
        name,
        kind: 'consumable',
        charges: 1,
        grantedAbilityIds: []
      })
    ).toBeTrue();

    const item = store.hero().backpack.find((candidate) => candidate.name === name);

    if (!item) {
      fail(`Expected ${name} to be in the backpack.`);
      throw new Error(`Expected ${name} to be in the backpack.`);
    }

    return item;
  }
});
