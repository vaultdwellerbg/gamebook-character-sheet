import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AbilityType, ActiveAbilityOrigin } from '../../core/models/hero.models';
import { HeroStoreService } from '../../core/services/hero-store.service';
import { getControlValue } from '../../core/utils/dom-event-value';

const ABILITY_TYPE_FILTERS: readonly { value: 'all' | AbilityType; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'mo', label: 'Modifier' },
  { value: 'co', label: 'Combat' },
  { value: 'pa', label: 'Passive' },
  { value: 'sp', label: 'Special' },
  { value: 'set', label: 'Set' },
  { value: 'unknown', label: 'Unknown' }
];

type AbilityTypeFilter = (typeof ABILITY_TYPE_FILTERS)[number]['value'];

@Component({
  selector: 'app-abilities-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './abilities-page.component.html',
  styleUrl: './abilities-page.component.css'
})
export class AbilitiesPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly abilityTypeFilters = ABILITY_TYPE_FILTERS;
  protected readonly searchTerm = signal('');
  protected readonly selectedType = signal<AbilityTypeFilter>('all');
  protected readonly filteredAbilities = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const selectedType = this.selectedType();

    return this.store.abilities().filter((ability) => {
      const haystack = [
        ability.name,
        ability.summary,
        ability.rulesText,
        ability.linkedAbilityNames?.join(' '),
        ability.type
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch = !query || haystack.includes(query);
      const matchesType = selectedType === 'all' || ability.type === selectedType;

      return matchesSearch && matchesType;
    });
  });

  protected updateSearchTerm(event: Event): void {
    this.searchTerm.set(getControlValue(event));
  }

  protected updateSelectedType(event: Event): void {
    const nextType = getControlValue(event);

    if (ABILITY_TYPE_FILTERS.some((filter) => filter.value === nextType)) {
      this.selectedType.set(nextType as AbilityTypeFilter);
    }
  }

  protected describeOrigin(origin: ActiveAbilityOrigin): string {
    if (origin.kind === 'career') {
      return `${origin.sourceName} career`;
    }

    if (origin.kind === 'socket') {
      return `${origin.sourceName} on ${origin.parentItemName}`;
    }

    if (origin.kind === 'backpack') {
      return `${origin.sourceName} in backpack`;
    }

    if (origin.kind === 'item') {
      return origin.sourceName;
    }

    return origin.sourceName;
  }

  protected describeOrigins(origins: ActiveAbilityOrigin[]): string {
    return origins.map((origin) => this.describeOrigin(origin)).join(', ');
  }
}
