import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  signal,
  viewChild
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import {
  AbilityDefinition,
  BackpackItem,
  BackpackItemInput,
  BackpackItemKind
} from '../../core/models/hero.models';
import { HeroStoreService } from '../../core/services/hero-store.service';
import {
  createDialogHeadingId,
  focusElement,
  restoreFocus,
  trapDialogFocus
} from '../../core/utils/dialog-accessibility';
import { getControlValue } from '../../core/utils/dom-event-value';

@Component({
  selector: 'app-backpack-item-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './backpack-item-dialog.component.html',
  styleUrl: './backpack-item-dialog.component.css'
})
export class BackpackItemDialogComponent implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(HeroStoreService);
  private readonly previousFocusedElement =
    typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

  readonly item = input<BackpackItem | null>(null);
  readonly dialogCancel = output<void>();
  readonly saveItem = output<BackpackItemInput>();

  protected readonly headingId = createDialogHeadingId('backpack-item-dialog-title');
  protected readonly dialogCard = viewChild.required<ElementRef<HTMLElement>>('dialogCard');
  protected readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');
  protected readonly abilitySearch = signal('');
  protected readonly selectedKind = signal<BackpackItemKind>('consumable');
  protected readonly tracksUses = computed(() => this.selectedKind() === 'consumable');
  protected readonly abilities = computed(() =>
    [...this.store.abilities()].sort((left, right) => left.name.localeCompare(right.name))
  );
  protected readonly abilitySuggestions = computed(() => {
    const query = this.abilitySearch().trim().toLowerCase();
    const selectedIds = new Set(this.form.controls.grantedAbilityIds.value);

    if (!query) return [];

    return this.abilities()
      .filter(
        (ability) => !selectedIds.has(ability.id) && ability.name.toLowerCase().includes(query)
      )
      .sort((left, right) => suggestionRank(left, query) - suggestionRank(right, query))
      .slice(0, 6);
  });
  protected readonly form = this.fb.group({
    name: this.fb.nonNullable.control(''),
    kind: this.fb.nonNullable.control<BackpackItemKind>('consumable'),
    charges: this.fb.control<number | null>(1),
    grantedAbilityIds: this.fb.nonNullable.control<string[]>([]),
    notes: this.fb.nonNullable.control('')
  });

  constructor() {
    effect(() => {
      const item = this.item();
      const kind = item?.kind ?? 'consumable';
      this.selectedKind.set(kind);
      this.form.reset(
        {
          name: item?.name ?? '',
          kind,
          charges: kind === 'consumable' ? (item?.charges ?? 1) : null,
          grantedAbilityIds: item?.grantedAbilityIds ?? [],
          notes: item?.notes ?? ''
        },
        { emitEvent: false }
      );
      this.abilitySearch.set('');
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

  protected updateKind(event: Event): void {
    const kind = toBackpackItemKind(getControlValue(event));
    this.selectedKind.set(kind);
    this.form.controls.kind.setValue(kind);

    if (kind === 'consumable') {
      this.form.controls.charges.setValue(this.form.controls.charges.value ?? 1);
      return;
    }

    this.form.controls.charges.setValue(null);
  }

  protected updateAbilitySearch(event: Event): void {
    this.abilitySearch.set(getControlValue(event));
  }

  protected addAbility(abilityId: string): void {
    const currentIds = this.form.controls.grantedAbilityIds.value;

    if (currentIds.includes(abilityId)) return;

    this.form.controls.grantedAbilityIds.setValue([...currentIds, abilityId]);
    this.abilitySearch.set('');
  }

  protected removeAbility(abilityId: string): void {
    const nextIds = this.form.controls.grantedAbilityIds.value.filter(
      (candidate) => candidate !== abilityId
    );
    this.form.controls.grantedAbilityIds.setValue(nextIds);
  }

  protected selectedAbilities(): AbilityDefinition[] {
    return this.abilities().filter((ability) =>
      this.form.controls.grantedAbilityIds.value.includes(ability.id)
    );
  }

  protected submit(): void {
    const value = this.form.getRawValue();
    this.saveItem.emit({
      name: value.name,
      kind: value.kind,
      charges: value.kind === 'consumable' ? (value.charges ?? undefined) : undefined,
      grantedAbilityIds: value.grantedAbilityIds,
      notes: value.notes
    });
  }
}

function toBackpackItemKind(value: string): BackpackItemKind {
  return value === 'quest' || value === 'misc' ? value : 'consumable';
}

function suggestionRank(ability: Pick<AbilityDefinition, 'name'>, query: string): number {
  const name = ability.name.toLowerCase();
  return name === query ? 0 : name.startsWith(query) ? 1 : name.includes(query) ? 2 : 3;
}
