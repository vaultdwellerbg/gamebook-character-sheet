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
import { AbilityDefinition, HeroCareer, HeroCareerInput } from '../../core/models/hero.models';
import { HeroStoreService } from '../../core/services/hero-store.service';
import {
  createDialogHeadingId,
  focusElement,
  restoreFocus,
  trapDialogFocus
} from '../../core/utils/dialog-accessibility';
import { getControlValue } from '../../core/utils/dom-event-value';

@Component({
  selector: 'app-career-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './career-dialog.component.html',
  styleUrl: './career-dialog.component.css'
})
export class CareerDialogComponent implements OnDestroy {
  private readonly store = inject(HeroStoreService);
  private readonly previousFocusedElement =
    typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

  readonly career = input<HeroCareer | undefined>();
  readonly dialogCancel = output<void>();
  readonly saveCareer = output<HeroCareerInput>();
  readonly clearCareer = output<void>();

  protected readonly headingId = createDialogHeadingId('career-dialog-title');
  protected readonly dialogCard = viewChild.required<ElementRef<HTMLElement>>('dialogCard');
  protected readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');
  protected readonly careerName = signal('');
  protected readonly abilitySearch = signal('');
  protected readonly selectedAbilityIds = signal<string[]>([]);
  protected readonly canSave = computed(() => Boolean(this.careerName().trim()));
  protected readonly abilities = computed(() =>
    [...this.store.abilities()].sort((left, right) => left.name.localeCompare(right.name))
  );
  protected readonly selectedAbilities = computed(() =>
    this.abilities().filter((ability) => this.selectedAbilityIds().includes(ability.id))
  );
  protected readonly abilitySuggestions = computed(() => {
    const query = this.abilitySearch().trim().toLowerCase();
    const selectedIds = new Set(this.selectedAbilityIds());

    if (!query || selectedIds.size >= 2) {
      return [];
    }

    return this.abilities()
      .filter(
        (ability) => !selectedIds.has(ability.id) && ability.name.toLowerCase().includes(query)
      )
      .sort((left, right) => suggestionRank(left, query) - suggestionRank(right, query))
      .slice(0, 6);
  });

  constructor() {
    effect(() => {
      const career = this.career();
      this.careerName.set(career?.name ?? '');
      this.selectedAbilityIds.set(career?.abilityIds ?? []);
      this.abilitySearch.set('');
      queueMicrotask(() => focusElement(this.nameInput()?.nativeElement));
    });
  }

  ngOnDestroy(): void {
    restoreFocus(this.previousFocusedElement);
  }

  protected updateCareerName(event: Event): void {
    this.careerName.set(getControlValue(event));
  }

  protected updateAbilitySearch(event: Event): void {
    this.abilitySearch.set(getControlValue(event));
  }

  protected handleDialogKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.dialogCancel.emit();
      return;
    }

    trapDialogFocus(event, this.dialogCard().nativeElement);
  }

  protected addAbility(abilityId: string): void {
    if (this.selectedAbilityIds().includes(abilityId) || this.selectedAbilityIds().length >= 2) {
      return;
    }

    this.selectedAbilityIds.update((abilityIds) => [...abilityIds, abilityId]);
    this.abilitySearch.set('');
  }

  protected removeAbility(abilityId: string): void {
    this.selectedAbilityIds.update((abilityIds) =>
      abilityIds.filter((candidate) => candidate !== abilityId)
    );
  }

  protected save(): void {
    if (!this.canSave()) {
      return;
    }

    this.saveCareer.emit({
      name: this.careerName(),
      abilityIds: this.selectedAbilityIds()
    });
  }
}

function suggestionRank(ability: Pick<AbilityDefinition, 'name'>, query: string): number {
  const name = ability.name.toLowerCase();
  return name === query ? 0 : name.startsWith(query) ? 1 : name.includes(query) ? 2 : 3;
}
