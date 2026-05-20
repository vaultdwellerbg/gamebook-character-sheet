import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, ElementRef, inject, input, OnDestroy, output, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { BackpackItem, BackpackItemInput } from '../../core/models/hero.models';
import { createDialogHeadingId, focusElement, restoreFocus, trapDialogFocus } from '../../core/utils/dialog-accessibility';

@Component({
  selector: 'app-backpack-item-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './backpack-item-dialog.component.html',
  styleUrl: './backpack-item-dialog.component.css'
})
export class BackpackItemDialogComponent implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly previousFocusedElement =
    typeof document !== 'undefined' && document.activeElement instanceof HTMLElement ? document.activeElement : null;

  readonly item = input<BackpackItem | null>(null);
  readonly dialogCancel = output<void>();
  readonly saveItem = output<BackpackItemInput>();

  protected readonly headingId = createDialogHeadingId('backpack-item-dialog-title');
  protected readonly dialogCard = viewChild.required<ElementRef<HTMLElement>>('dialogCard');
  protected readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');
  protected readonly form = this.fb.group({
    name: this.fb.nonNullable.control(''),
    kind: this.fb.nonNullable.control<'consumable' | 'quest' | 'misc'>('consumable'),
    charges: this.fb.control<number | null>(1),
    notes: this.fb.nonNullable.control('')
  });

  constructor() {
    effect(() => {
      const item = this.item();
      this.form.reset(
        {
          name: item?.name ?? '',
          kind: item?.kind ?? 'consumable',
          charges: item?.charges ?? 1,
          notes: item?.notes ?? ''
        },
        { emitEvent: false }
      );
      queueMicrotask(() => focusElement(this.nameInput()?.nativeElement));
    });
  }

  ngOnDestroy(): void {
    restoreFocus(this.previousFocusedElement);
  }

  protected handleDialogKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.requestCancel();
      return;
    }

    trapDialogFocus(event, this.dialogCard().nativeElement);
  }

  protected requestCancel(): void {
    this.dialogCancel.emit();
  }

  protected submit(): void {
    const value = this.form.getRawValue();
    this.saveItem.emit({
      name: value.name,
      kind: value.kind,
      charges: value.charges ?? undefined,
      notes: value.notes
    });
  }
}
