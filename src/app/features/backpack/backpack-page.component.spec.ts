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
    store.addBackpackItem({ name: 'Smoke Bomb', kind: 'consumable', charges: 1 });
    fixture.detectChanges();

    let slotTexts = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.slot')
    ).map((slot) => slot.textContent ?? '');
    expect(slotTexts.some((text) => text.includes('Smoke Bomb'))).toBeTrue();

    const itemId = store.hero().backpack.find((item) => item.name === 'Smoke Bomb')?.id;
    expect(itemId).toBeDefined();

    store.removeBackpackItem(itemId!);
    fixture.detectChanges();

    slotTexts = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.slot')).map(
      (slot) => slot.textContent ?? ''
    );
    expect(slotTexts.some((text) => text.includes('Smoke Bomb'))).toBeFalse();
  });

  it('adds and removes backpack items through the component actions', () => {
    component['openAddDialog']();
    component['saveItem']({ name: 'Lockpick Case', kind: 'misc', charges: 3 });
    fixture.detectChanges();

    expect(store.hero().backpack.some((item) => item.name === 'Lockpick Case')).toBeTrue();

    const itemId = store.hero().backpack.find((item) => item.name === 'Lockpick Case')?.id;
    expect(itemId).toBeDefined();

    component['removeItem'](itemId!);
    fixture.detectChanges();

    expect(store.hero().backpack.some((item) => item.name === 'Lockpick Case')).toBeFalse();
  });

  it('stashes a backpack item through the component action', () => {
    const item = store.hero().backpack[0];

    component['stashItem'](item.id);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(store.hero().backpack.some((candidate) => candidate.id === item.id)).toBeFalse();
    expect(store.hero().stash[0]?.item.name).toBe(item.name);
    expect(text).toContain('Item stored in the safe house.');
  });

  it('renders item actions as accessible icon buttons', () => {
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
    store.stashEquipmentItem('main-hand');

    for (const item of [...store.hero().backpack]) {
      store.stashBackpackItem(item.id);
    }

    store.addBackpackItem({ name: 'Smoke Bomb', kind: 'consumable' });
    const smokeBomb = store.hero().backpack.find((item) => item.name === 'Smoke Bomb');
    if (!smokeBomb) {
      fail('Expected Smoke Bomb to be in the backpack.');
      return;
    }

    store.stashBackpackItem(smokeBomb.id);
    store.addBackpackItem({ name: 'Lockpick Case', kind: 'misc' });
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
    store.addBackpackItem({ name: 'Smoke Bomb', kind: 'consumable', charges: 1 });
    store.addBackpackItem({ name: 'Lockpick Case', kind: 'misc', charges: 3 });
    store.addBackpackItem({ name: 'Reserve Flask', kind: 'consumable', charges: 1 });
    fixture.detectChanges();

    expect(store.backpackSlotsRemaining()).toBe(0);

    const beforeCount = store.hero().backpack.length;
    component['openAddDialog']();
    component['saveItem']({ name: 'Map Fragment', kind: 'quest' });

    expect(store.hero().backpack.length).toBe(beforeCount);
  });

  it('opens edit mode and updates a backpack item through the dialog flow', () => {
    const itemId = store.hero().backpack[0].id;

    component['openEditDialog'](itemId);
    component['saveItem']({
      name: 'Flask of Healing',
      kind: 'consumable',
      charges: 0,
      notes: 'Empty'
    });

    expect(store.hero().backpack[0].charges).toBe(0);
    expect(store.hero().backpack[0].notes).toBe('Empty');
    expect(component['editingItem']()).toBeNull();
  });
});
