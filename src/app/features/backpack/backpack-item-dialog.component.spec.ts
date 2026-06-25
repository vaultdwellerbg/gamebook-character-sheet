import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BackpackItemDialogComponent } from './backpack-item-dialog.component';

describe('BackpackItemDialogComponent', () => {
  let fixture: ComponentFixture<BackpackItemDialogComponent>;
  let component: BackpackItemDialogComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BackpackItemDialogComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(BackpackItemDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('patches the form from the provided backpack item', () => {
    fixture.componentRef.setInput('item', {
      id: 'healing-flask',
      name: 'Flask of Healing',
      kind: 'consumable',
      charges: 1,
      grantedAbilityIds: ['heal'],
      notes: 'Restore 6 health'
    });
    fixture.detectChanges();

    const value = component['form'].getRawValue();

    expect(value.name).toBe('Flask of Healing');
    expect(value.kind).toBe('consumable');
    expect(value.charges).toBe(1);
    expect(value.grantedAbilityIds).toEqual(['heal']);
    expect(value.notes).toBe('Restore 6 health');
  });

  it('emits the entered backpack payload on submit', () => {
    const emitSpy = spyOn(component['saveItem'], 'emit');

    component['form'].setValue({
      name: 'Lockpick Case',
      kind: 'misc',
      charges: 3,
      grantedAbilityIds: ['focus'],
      notes: 'Useful for sealed doors'
    });
    component['selectedKind'].set('misc');

    component['submit']();

    expect(emitSpy).toHaveBeenCalledWith({
      name: 'Lockpick Case',
      kind: 'misc',
      charges: undefined,
      grantedAbilityIds: ['focus'],
      notes: 'Useful for sealed doors'
    });
  });

  it('renders the dialog header without a duplicate close button', () => {
    const nativeElement = fixture.nativeElement as HTMLElement;
    const header = nativeElement.querySelector('.dialog-header') as HTMLElement;

    expect(header.textContent).toContain('Add Backpack Item');
    expect(Array.from(header.querySelectorAll('button'))).toEqual([]);
  });

  (['misc', 'quest'] as const).forEach((kind) => {
    it(`hides uses immediately when opening an existing ${kind} item`, () => {
      fixture.componentRef.setInput('item', {
        id: `${kind}-item`,
        name: kind === 'misc' ? 'Lockpick Case' : 'Map Fragment',
        kind,
        charges: 4,
        grantedAbilityIds: [],
        notes: 'Already saved'
      });
      fixture.detectChanges();

      const nativeElement = fixture.nativeElement as HTMLElement;
      const value = component['form'].getRawValue();

      expect(value.kind).toBe(kind);
      expect(value.charges).toBeNull();
      expect(component['tracksUses']()).toBeFalse();
      expect(nativeElement.querySelector('input[formControlName="charges"]')).toBeNull();
    });
  });

  it('tracks uses only when the item kind is consumable', () => {
    const nativeElement = fixture.nativeElement as HTMLElement;
    const kindSelect = nativeElement.querySelector(
      'select[formControlName="kind"]'
    ) as HTMLSelectElement;

    expect(nativeElement.querySelector('input[formControlName="charges"]')).not.toBeNull();

    kindSelect.value = 'misc';
    kindSelect.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(component['tracksUses']()).toBeFalse();
    expect(component['form'].controls.charges.value).toBeNull();
    expect(nativeElement.querySelector('input[formControlName="charges"]')).toBeNull();

    kindSelect.value = 'consumable';
    kindSelect.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(component['tracksUses']()).toBeTrue();
    expect(component['form'].controls.charges.value).toBe(1);
    expect(nativeElement.querySelector('input[formControlName="charges"]')).not.toBeNull();
  });

  it('suggests abilities by name only and limits suggestions', () => {
    component['abilitySearch'].set('heal');
    fixture.detectChanges();

    const suggestions = component['abilitySuggestions']().map((ability) => ability.id);

    expect(suggestions).toContain('heal');
    expect(suggestions.length).toBeLessThanOrEqual(6);

    component['abilitySearch'].set('surround');
    fixture.detectChanges();

    expect(component['abilitySuggestions']()).toEqual([]);
  });

  it('excludes selected abilities and ranks suggestions by exact, starts-with, then contains', () => {
    component['abilitySearch'].set('heal');
    fixture.detectChanges();

    const healSuggestions = component['abilitySuggestions']();
    const healIndex = healSuggestions.findIndex((ability) => ability.id === 'heal');
    const greaterHealIndex = healSuggestions.findIndex((ability) => ability.id === 'greater-heal');

    expect(healIndex).toBe(0);
    expect(greaterHealIndex).toBeGreaterThan(healIndex);

    component['abilitySearch'].set('');
    component['form'].controls.grantedAbilityIds.setValue(['heal']);
    component['abilitySearch'].set('heal');
    fixture.detectChanges();

    expect(component['abilitySuggestions']().map((ability) => ability.id)).not.toContain('heal');

    component['form'].controls.grantedAbilityIds.setValue([]);
    component['abilitySearch'].set('he');
    fixture.detectChanges();

    const startsAndContainsSuggestions = component['abilitySuggestions']();
    const firstContainsIndex = startsAndContainsSuggestions.findIndex(
      (ability) => !ability.name.toLowerCase().startsWith('he')
    );

    expect(firstContainsIndex).toBeGreaterThan(0);
    expect(
      startsAndContainsSuggestions
        .slice(0, firstContainsIndex)
        .every((ability) => ability.name.toLowerCase().startsWith('he'))
    ).toBeTrue();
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
});
