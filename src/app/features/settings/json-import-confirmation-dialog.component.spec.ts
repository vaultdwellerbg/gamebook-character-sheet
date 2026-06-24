import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JsonImportConfirmationDialogComponent } from './json-import-confirmation-dialog.component';

describe('JsonImportConfirmationDialogComponent', () => {
  let fixture: ComponentFixture<JsonImportConfirmationDialogComponent>;
  let component: JsonImportConfirmationDialogComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JsonImportConfirmationDialogComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(JsonImportConfirmationDialogComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('fileName', 'hero-sheet.json');
    fixture.detectChanges();
  });

  it('shows the selected filename in an accessible dialog and focuses Cancel', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    const dialog = getDialog();
    const heading = dialog.querySelector('h2');

    if (!(heading instanceof HTMLElement)) {
      fail('Expected the JSON import dialog heading to render.');
      return;
    }

    expect(dialog.getAttribute('role')).toBe('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(dialog.textContent).toContain('hero-sheet.json');
    expect(document.activeElement).toBe(getButton('Cancel'));
  });

  it('emits cancel when Escape is pressed or the backdrop is clicked', () => {
    const cancelSpy = spyOn(component['dialogCancel'], 'emit');
    const dialog = getDialog();
    const backdrop = fixture.nativeElement.querySelector('.dialog-backdrop') as HTMLButtonElement;

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    backdrop.click();

    expect(cancelSpy).toHaveBeenCalledTimes(2);
  });

  it('emits confirmation from the destructive action', () => {
    const confirmSpy = spyOn(component['importConfirmed'], 'emit');

    getButton('Import and replace current state').click();

    expect(confirmSpy).toHaveBeenCalled();
  });

  it('cycles focus from the final action back to Cancel', () => {
    const dialog = getDialog();
    const cancelButton = getButton('Cancel');
    const confirmButton = getButton('Import and replace current state');
    confirmButton.focus();

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));

    expect(document.activeElement).toBe(cancelButton);
  });

  it('restores focus to the opener when destroyed', async () => {
    const opener = document.createElement('button');
    opener.type = 'button';
    opener.textContent = 'Upload JSON file';
    document.body.append(opener);
    opener.focus();

    const restoreFixture = TestBed.createComponent(JsonImportConfirmationDialogComponent);
    restoreFixture.componentRef.setInput('fileName', 'hero-sheet.json');
    restoreFixture.detectChanges();
    await restoreFixture.whenStable();
    restoreFixture.destroy();
    await Promise.resolve();

    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  function getDialog(): HTMLElement {
    const dialog = fixture.nativeElement.querySelector('.dialog-card');

    if (!(dialog instanceof HTMLElement)) {
      throw new Error('Expected the JSON import confirmation dialog to render.');
    }

    return dialog;
  }

  function getButton(label: string): HTMLButtonElement {
    const button = Array.from(getDialog().querySelectorAll<HTMLButtonElement>('button')).find(
      (candidate) => candidate.textContent?.trim() === label
    );

    if (!(button instanceof HTMLButtonElement)) {
      throw new Error(`Expected to find the ${label} button.`);
    }

    return button;
  }
});
