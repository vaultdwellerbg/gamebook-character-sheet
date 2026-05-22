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
      notes: 'Restore 6 health'
    });
    fixture.detectChanges();

    const value = component['form'].getRawValue();

    expect(value.name).toBe('Flask of Healing');
    expect(value.kind).toBe('consumable');
    expect(value.charges).toBe(1);
    expect(value.notes).toBe('Restore 6 health');
  });

  it('emits the entered backpack payload on submit', () => {
    const emitSpy = spyOn(component['saveItem'], 'emit');

    component['form'].setValue({
      name: 'Lockpick Case',
      kind: 'misc',
      charges: 3,
      notes: 'Useful for sealed doors'
    });

    component['submit']();

    expect(emitSpy).toHaveBeenCalledWith({
      name: 'Lockpick Case',
      kind: 'misc',
      charges: 3,
      notes: 'Useful for sealed doors'
    });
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
