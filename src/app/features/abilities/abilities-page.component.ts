import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeroStoreService } from '../../core/services/hero-store.service';

@Component({
  selector: 'app-abilities-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="abilities-layout">
      <article class="card card-wide">
        <p class="section-label">Browse Glossary</p>
        <div class="toolbar">
          <input [(ngModel)]="searchTerm" type="search" placeholder="Search abilities, requirements, or linked rules">
          <p>{{ filteredAbilities().length }} abilities shown</p>
        </div>
      </article>

      <article class="card">
        <p class="section-label">Career Abilities</p>
        @if (store.currentCareer(); as career) {
          <h2>{{ career.name }}</h2>
          <div class="ability-list">
            @for (ability of store.currentCareerAbilities(); track ability.id) {
              <article class="ability-card">
                <header>
                  <strong>{{ ability.name }}</strong>
                  <span>{{ ability.type }}</span>
                </header>
                <p>{{ ability.summary ?? ability.rulesText }}</p>
              </article>
            }
          </div>
        } @else {
          <p class="empty-state">Choose a path and career to activate the hero's two career abilities.</p>
        }
      </article>

      <article class="card">
        <p class="section-label">Active Sheet Abilities</p>
        <div class="ability-list">
          @for (ability of store.activeAbilities(); track ability.id) {
            <article class="ability-card">
              <header>
                <strong>{{ ability.name }}</strong>
                <span>{{ ability.type }}</span>
              </header>
              <p>{{ ability.rulesText }}</p>
              @if (ability.usageLimit) {
                <small>{{ ability.usageLimit }}</small>
              }
            </article>
          } @empty {
            <p class="empty-state">No active abilities yet beyond the starter gear.</p>
          }
        </div>
      </article>

      <article class="card card-wide">
        <p class="section-label">Glossary Seed</p>
        <div class="ability-list glossary-list">
          @for (ability of filteredAbilities(); track ability.id) {
            <article class="ability-card">
              <header>
                <div>
                  <strong>{{ ability.name }}</strong>
                  <small>{{ ability.sourceType }}</small>
                </div>
                <span>{{ ability.type }}</span>
              </header>
              <p>{{ ability.rulesText }}</p>
              @if (ability.requirements?.length) {
                <small>Requirements: {{ ability.requirements?.join(', ') }}</small>
              }
              @if (ability.usageLimit) {
                <small>{{ ability.usageLimit }}</small>
              }
              @if (ability.linkedAbilityNames?.length) {
                <small>Linked: {{ ability.linkedAbilityNames?.join(', ') }}</small>
              }
            </article>
          } @empty {
            <p class="empty-state">No abilities matched that search.</p>
          }
        </div>
      </article>
    </section>
  `,
  styles: `
    .abilities-layout {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
    }

    .card {
      border-radius: var(--radius-xl);
      background: var(--surface);
      border: 1px solid var(--line);
      padding: 22px;
      box-shadow: var(--shadow);
      min-width: 0;
    }

    .card-wide {
      grid-column: span 2;
    }

    .section-label {
      margin: 0 0 12px;
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 0.74rem;
      color: var(--ink-soft);
    }

    .toolbar {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
    }

    input {
      flex: 1 1 320px;
      border-radius: 999px;
      border: 1px solid var(--line);
      padding: 12px 16px;
      background: rgba(255, 251, 242, 0.9);
    }

    .ability-list {
      display: grid;
      gap: 12px;
    }

    .glossary-list {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .ability-card {
      border-radius: var(--radius-md);
      border: 1px solid var(--line);
      padding: 16px;
      background: rgba(255, 251, 242, 0.75);
    }

    article > header {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 8px;
      align-items: flex-start;
    }

    strong {
      display: block;
      font-size: 1.1rem;
    }

    span {
      min-width: 42px;
      text-align: center;
      border-radius: 999px;
      padding: 4px 8px;
      background: rgba(143, 59, 34, 0.12);
      text-transform: uppercase;
      font-size: 0.75rem;
    }

    small {
      display: block;
      margin-top: 8px;
      color: var(--ink-soft);
      line-height: 1.5;
    }

    p {
      margin: 0;
      color: var(--ink-soft);
      line-height: 1.6;
    }

    .empty-state {
      color: var(--ink-soft);
      line-height: 1.6;
    }

    @media (max-width: 900px) {
      .abilities-layout,
      .glossary-list {
        grid-template-columns: 1fr;
      }

      .card-wide {
        grid-column: span 1;
      }
    }
  `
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
