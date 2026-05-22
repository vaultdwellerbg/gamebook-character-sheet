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
import { EquipmentItemInput, EquippedItem } from '../../core/models/hero.models';
import { HeroStoreService } from '../../core/services/hero-store.service';
import {
  createDialogHeadingId,
  focusElement,
  restoreFocus,
  trapDialogFocus
} from '../../core/utils/dialog-accessibility';
import { getControlValue } from '../../core/utils/dom-event-value';

@Component({
  selector: 'app-equipment-item-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './equipment-item-dialog.component.html',
  styleUrl: './equipment-item-dialog.component.css'
})
export class EquipmentItemDialogComponent implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(HeroStoreService);
  private readonly previousFocusedElement =
    typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

  readonly slotLabel = input.required<string>();
  readonly item = input<EquippedItem | null>(null);
  readonly dialogCancel = output<void>();
  readonly saveItem = output<EquipmentItemInput>();

  protected readonly headingId = createDialogHeadingId('equipment-item-dialog-title');
  protected readonly dialogCard = viewChild.required<ElementRef<HTMLElement>>('dialogCard');
  protected readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');
  protected readonly abilitySearch = signal('');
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
  protected readonly form = this.fb.nonNullable.group({
    name: '',
    speed: 0,
    brawn: 0,
    magic: 0,
    armour: 0,
    grantedAbilityIds: this.fb.nonNullable.control<string[]>([]),
    notes: ''
  });

  constructor() {
    effect(() => {
      const item = this.item();
      this.form.reset(
        {
          name: item?.name ?? '',
          speed: item?.bonuses?.speed ?? 0,
          brawn: item?.bonuses?.brawn ?? 0,
          magic: item?.bonuses?.magic ?? 0,
          armour: item?.bonuses?.armour ?? 0,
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

  protected updateAbilitySearch(event: Event): void {
    this.abilitySearch.set(getControlValue(event));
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

  protected selectedAbilities() {
    return this.abilities().filter((ability) =>
      this.form.controls.grantedAbilityIds.value.includes(ability.id)
    );
  }

  protected submit(): void {
    const value = this.form.getRawValue();
    this.saveItem.emit({
      name: value.name,
      bonuses: { speed: value.speed, brawn: value.brawn, magic: value.magic, armour: value.armour },
      grantedAbilityIds: value.grantedAbilityIds,
      notes: value.notes
    });
  }
}

function suggestionRank(ability: { name: string }, query: string): number {
  const name = ability.name.toLowerCase();
  return name === query ? 0 : name.startsWith(query) ? 1 : name.includes(query) ? 2 : 3;
}
