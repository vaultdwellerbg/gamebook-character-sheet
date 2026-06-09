import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeroStoreService } from '../../core/services/hero-store.service';
import { StashPageComponent } from './stash-page.component';

describe('StashPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<StashPageComponent>;
  let component: StashPageComponent;
  let store: HeroStoreService;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [StashPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(StashPageComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(HeroStoreService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
  });

  it('renders four safe house boxes and capacity info', () => {
    const nativeElement = fixture.nativeElement as HTMLElement;
    const slots = nativeElement.querySelectorAll('.slot');
    const text = nativeElement.textContent ?? '';

    expect(slots.length).toBe(4);
    expect(text).toContain('Safe House');
    expect(text).toContain('0/4 objects stored');
    expect(text).toContain('4 object slots remaining');
  });

  it('renders stashed equipment and backpack item details', () => {
    equipIronSword();
    const flask = addBackpackItem('Flask of Healing', ['heal']);

    store.stashEquipmentItem('main-hand');
    store.stashBackpackItem(flask.id);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Iron Sword');
    expect(text).toContain('Equipment · main hand');
    expect(text).toContain('ability bleed');
    expect(text).toContain('Flask of Healing');
    expect(text).toContain('Backpack · consumable · 1 use');
    expect(text).toContain('Abilities: Heal');
  });

  it('re-equips an item through the page action', () => {
    equipIronSword();
    store.stashEquipmentItem('main-hand');

    const entry = store.hero().stash[0];
    if (!entry) {
      fail('Expected a stashed item.');
      return;
    }

    component['reequipEntry'](entry.id);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(store.hero().equipment.slots['main-hand']?.name).toBe('Iron Sword');
    expect(store.hero().stash).toEqual([]);
    expect(text).toContain('Item re-equipped from the safe house.');
  });

  it('deletes a stashed item through the page action', () => {
    equipIronSword();
    store.stashEquipmentItem('main-hand');

    const entry = store.hero().stash[0];
    if (!entry) {
      fail('Expected a stashed item.');
      return;
    }

    component['deleteEntry'](entry.id);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;

    expect(store.hero().stash).toEqual([]);
    expect(text).toContain('Item deleted from the safe house.');
  });

  it('disables backpack re-equip when the backpack is full', () => {
    const item = addBackpackItem('Flask of Healing');
    store.stashBackpackItem(item.id);
    store.addBackpackItem({ name: 'Smoke Bomb', kind: 'consumable', grantedAbilityIds: [] });
    store.addBackpackItem({ name: 'Lockpick Case', kind: 'misc', grantedAbilityIds: [] });
    store.addBackpackItem({ name: 'Reserve Flask', kind: 'consumable', grantedAbilityIds: [] });
    store.addBackpackItem({ name: 'Torch Kit', kind: 'misc', grantedAbilityIds: [] });
    store.addBackpackItem({ name: 'Field Rations', kind: 'consumable', grantedAbilityIds: [] });
    fixture.detectChanges();

    const nativeElement = fixture.nativeElement as HTMLElement;
    const reequipButton = nativeElement.querySelector(
      'button[aria-label="Re-equip Flask of Healing"]'
    ) as HTMLButtonElement | null;

    expect(store.backpackSlotsRemaining()).toBe(0);
    expect(reequipButton?.disabled).toBeTrue();
    expect(nativeElement.textContent).toContain('Backpack is full.');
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

  function addBackpackItem(name: string, grantedAbilityIds: string[] = []) {
    expect(
      store.addBackpackItem({
        name,
        kind: 'consumable',
        charges: 1,
        grantedAbilityIds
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
