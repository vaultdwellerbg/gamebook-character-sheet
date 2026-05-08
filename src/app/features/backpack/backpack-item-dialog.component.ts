import { CommonModule } from '@angular/common';
import { Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { BackpackItem, BackpackItemInput } from '../../core/models/hero.models';

@Component({
  selector: 'app-backpack-item-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './backpack-item-dialog.component.html',
  styleUrl: './backpack-item-dialog.component.css'
})
export class BackpackItemDialogComponent {
  private readonly fb = inject(FormBuilder);

  readonly item = input<BackpackItem | null>(null);
  readonly cancel = output<void>();
  readonly saveItem = output<BackpackItemInput>();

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
    });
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
