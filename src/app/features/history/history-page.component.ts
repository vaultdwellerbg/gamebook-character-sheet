import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HeroStoreService } from '../../core/services/hero-store.service';

@Component({
  selector: 'app-history-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <section class="history-stack">
      @for (entry of store.hero().history; track entry.id) {
        <article class="history-card">
          <span>{{ entry.type | titlecase }}</span>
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
}
