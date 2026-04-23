import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeroStoreService } from '../../core/services/hero-store.service';

@Component({
  selector: 'app-abilities-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './abilities-page.component.html',
  styleUrl: './abilities-page.component.css'
})
export class AbilitiesPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly searchTerm = signal('');
  protected readonly filteredAbilities = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();

    if (!query) {
      return this.store.abilities();
    }

    return this.store.abilities().filter((ability) => {
      const haystack = [
        ability.name,
        ability.summary,
        ability.rulesText,
        ability.requirements?.join(' '),
        ability.linkedAbilityNames?.join(' '),
        ability.sourceType,
        ability.type
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  });
}
