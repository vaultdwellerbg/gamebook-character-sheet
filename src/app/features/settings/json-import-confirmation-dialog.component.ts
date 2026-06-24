import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  OnDestroy,
  output,
  viewChild
} from '@angular/core';
import {
  createDialogHeadingId,
  focusElement,
  restoreFocus,
  trapDialogFocus
} from '../../core/utils/dialog-accessibility';

@Component({
  selector: 'app-json-import-confirmation-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './json-import-confirmation-dialog.component.html',
  styleUrl: './json-import-confirmation-dialog.component.css'
})
export class JsonImportConfirmationDialogComponent implements OnDestroy {
  private readonly previousFocusedElement =
    typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

  readonly fileName = input.required<string>();
  readonly dialogCancel = output<void>();
  readonly importConfirmed = output<void>();

  protected readonly headingId = createDialogHeadingId('json-import-dialog-title');
  protected readonly dialogCard = viewChild.required<ElementRef<HTMLElement>>('dialogCard');
  protected readonly cancelButton = viewChild<ElementRef<HTMLButtonElement>>('cancelButton');

  constructor() {
    queueMicrotask(() => focusElement(this.cancelButton()?.nativeElement));
  }

  ngOnDestroy(): void {
    restoreFocus(this.previousFocusedElement);
  }

  protected handleDialogKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.dialogCancel.emit();
      return;
    }

    trapDialogFocus(event, this.dialogCard().nativeElement);
  }
}
