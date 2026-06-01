import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EquipmentItemDialogComponent } from './equipment-item-dialog.component';

describe('EquipmentItemDialogComponent', () => {
  let fixture: ComponentFixture<EquipmentItemDialogComponent>;
  let component: EquipmentItemDialogComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EquipmentItemDialogComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EquipmentItemDialogComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('slotLabel', 'main hand');
    fixture.detectChanges();
  });

  it('patches the form from the provided item', () => {
    fixture.componentRef.setInput('item', {
      id: 'iron-sword',
      name: 'Iron Sword',
      slot: 'main-hand',
      bonuses: { brawn: 1 },
      grantedAbilityIds: ['bleed'],
      socketBonuses: [],
      notes: 'Starter weapon'
    });
    fixture.detectChanges();

    const value = component['form'].getRawValue();

    expect(value.name).toBe('Iron Sword');
    expect(value.brawn).toBe(1);
    expect(value.grantedAbilityIds).toEqual(['bleed']);
    expect(value.notes).toBe('Starter weapon');
  });

  it('emits the entered item payload on submit', () => {
    const emitSpy = spyOn(component['saveItem'], 'emit');

    component['form'].setValue({
      name: 'Oak Wand',
      speed: 0,
      brawn: 0,
      magic: 1,
      armour: 0,
      grantedAbilityIds: ['heal'],
      notes: 'Restoration focus'
    });

    component['submit']();

    expect(emitSpy).toHaveBeenCalledWith({
      name: 'Oak Wand',
      bonuses: { speed: 0, brawn: 0, magic: 1, armour: 0 },
      grantedAbilityIds: ['heal'],
      notes: 'Restoration focus'
    });
  });

  it('renders an uppercase slot title without add/edit label or header close button', () => {
    const nativeElement = fixture.nativeElement as HTMLElement;
    const header = nativeElement.querySelector('.dialog-header') as HTMLElement;
    const heading = header.querySelector('h2') as HTMLElement;
    const headerButtons = Array.from(header.querySelectorAll('button'));

    expect(heading.textContent?.trim()).toBe('main hand');
    expect(getComputedStyle(heading).textTransform).toBe('uppercase');
    expect(nativeElement.textContent).not.toContain('Add Item');
    expect(nativeElement.textContent).not.toContain('Edit Item');
    expect(headerButtons).toEqual([]);
  });

  it('suggests matching abilities from the search input', () => {
    component['abilitySearch'].set('heal');
    fixture.detectChanges();

    const suggestions = component['abilitySuggestions']().map((ability) => ability.id);

    expect(suggestions).toContain('heal');
    expect(suggestions.length).toBeLessThanOrEqual(6);
  });

  it('does not suggest abilities when only the description matches the search input', () => {
    component['abilitySearch'].set('surround');
    fixture.detectChanges();

    expect(component['abilitySuggestions']()).toEqual([]);
  });

  it('marks the dialog as accessible and focuses the name input', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('.dialog-card') as HTMLElement;
    const heading = dialog.querySelector('h2') as HTMLElement;
    const nameInput = fixture.nativeElement.querySelector(
      'input[formControlName="name"]'
    ) as HTMLInputElement;

    expect(dialog.getAttribute('role')).toBe('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(document.activeElement).toBe(nameInput);
  });

  it('emits cancel when escape is pressed inside the dialog', () => {
    const cancelSpy = spyOn(component['dialogCancel'], 'emit');
    const dialog = fixture.nativeElement.querySelector('.dialog-card') as HTMLElement;

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(cancelSpy).toHaveBeenCalled();
  });

  it('adds and removes abilities through the autocomplete picker', () => {
    component['abilitySearch'].set('heal');
    component['addAbility']('heal');
    fixture.detectChanges();

    expect(component['form'].controls.grantedAbilityIds.value).toEqual(['heal']);
    expect(component['abilitySearch']()).toBe('');
    expect(component['selectedAbilities']().map((ability) => ability.id)).toEqual(['heal']);

    component['removeAbility']('heal');

    expect(component['form'].controls.grantedAbilityIds.value).toEqual([]);
  });
});
