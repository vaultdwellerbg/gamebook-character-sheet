import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AbilityType, ActiveAbilityOrigin } from '../../core/models/hero.models';
import { HeroStoreService } from '../../core/services/hero-store.service';

const ABILITY_TYPE_FILTERS: ReadonlyArray<{ value: 'all' | AbilityType; label: string }> = [
  { value: 'all', label: 'All types' },
  { value: 'mo', label: 'Modifier' },
  { value: 'co', label: 'Combat' },
  { value: 'pa', label: 'Passive' },
  { value: 'sp', label: 'Special' },
  { value: 'set', label: 'Set' },
  { value: 'unknown', label: 'Unknown' }
];

@Component({
  selector: 'app-abilities-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './abilities-page.component.html',
  styleUrl: './abilities-page.component.css'
})
export class AbilitiesPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly abilityTypeFilters = ABILITY_TYPE_FILTERS;
  protected readonly searchTerm = signal('');
  protected readonly selectedType = signal<'all' | AbilityType>('all');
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

  protected describeOrigin(origin: ActiveAbilityOrigin): string {
    if (origin.kind === 'career') {
      return `${origin.sourceName} career`;
    }

    if (origin.kind === 'socket') {
      return `${origin.sourceName} on ${origin.parentItemName}`;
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
