import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { type HistoryEntry } from '../../core/models/hero.models';
import { HeroStoreService } from '../../core/services/hero-store.service';

const HISTORY_TYPE_LABELS: Record<HistoryEntry['type'], string> = {
  attribute: 'Attribute',
  gold: 'Gold',
  codeWords: 'Code Words',
  equipment: 'Equipment',
  backpack: 'Backpack',
  stash: 'Stash',
  path: 'Path',
  career: 'Career',
  ability: 'Ability'
};

@Component({
  selector: 'app-history-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <section class="history-stack">
      @for (entry of store.hero().history; track entry.id) {
        <article class="history-card">
          <span>{{ historyTypeLabel(entry.type) }}</span>
          <strong>{{ entry.message }}</strong>
          <p>{{ entry.createdAt | date: 'medium' }}</p>
        </article>
      }
    </section>
  `,
  styles: `
    .history-stack {
      display: grid;
      gap: 12px;
    }

    .history-card {
      border-radius: var(--radius-xl);
      background: var(--surface);
      border: 1px solid var(--line);
      padding: 20px;
      box-shadow: var(--shadow);
    }

    span {
      display: block;
      margin-bottom: 8px;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      font-size: 0.74rem;
      color: var(--ink-soft);
    }

    strong {
      display: block;
      margin-bottom: 6px;
      font-size: 1.1rem;
    }

    p {
      margin: 0;
      color: var(--ink-soft);
    }
  `
})
export class HistoryPageComponent {
  protected readonly store = inject(HeroStoreService);

  protected historyTypeLabel(type: HistoryEntry['type']): string {
    return HISTORY_TYPE_LABELS[type];
  }
}
