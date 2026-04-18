import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { HeroStoreService } from '../../core/services/hero-store.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="dashboard-grid">
      <article class="panel panel-wide">
        <p class="section-label">Current Sheet</p>
        <h2>{{ store.hero().name }}</h2>
        <p class="lede">
          Built around the five core DestinyQuest attributes, with local autosave and a route structure
          ready for later combat tracking.
        </p>

        <div class="stat-grid">
          @for (stat of stats(); track stat.label) {
            <article>
              <span>{{ stat.label }}</span>
              <strong>{{ stat.value }}</strong>
            </article>
          }
        </div>
      </article>

      <article class="panel">
        <p class="section-label">Quick Actions</p>
        <div class="actions">
          <button type="button" (click)="store.adjustHealth(4)">Heal 4</button>
          <button type="button" (click)="store.adjustHealth(-4)">Take 4 damage</button>
          <button type="button" (click)="store.adjustGold(10)">Gain 10 gold</button>
          <button type="button" (click)="store.adjustGold(-5)">Spend 5 gold</button>
        </div>
      </article>

      <article class="panel">
        <p class="section-label">Current Direction</p>
        <ul class="feature-list">
          <li>Combat tracker stays out of the first build.</li>
          <li>Backpack is locked to five slots.</li>
          <li>Career abilities update from path progression.</li>
        </ul>
      </article>

      <article class="panel panel-wide">
        <p class="section-label">Recent History</p>
        <div class="history-list">
          @for (entry of store.hero().history; track entry.id) {
            <article>
              <strong>{{ entry.message }}</strong>
              <span>{{ entry.createdAt | date: 'medium' }}</span>
            </article>
          }
        </div>
      </article>
    </section>
  `,
  styles: `
    .dashboard-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 18px;
    }

    .panel {
      border-radius: var(--radius-xl);
      background: var(--surface);
      border: 1px solid var(--line);
      padding: 22px;
      box-shadow: var(--shadow);
      backdrop-filter: blur(10px);
    }

    .panel-wide {
      grid-column: span 2;
    }

    .section-label {
      margin: 0 0 10px;
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 0.74rem;
      color: var(--ink-soft);
    }

    h2 {
      margin: 0;
      font-size: 2rem;
    }

    .lede {
      max-width: 60ch;
      color: var(--ink-soft);
      line-height: 1.6;
    }

    .stat-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 12px;
      margin-top: 18px;
    }

    .stat-grid article,
    .history-list article {
      border-radius: var(--radius-md);
      border: 1px solid var(--line);
      padding: 16px;
      background: rgba(255, 251, 242, 0.7);
    }

    .stat-grid span,
    .history-list span {
      display: block;
      color: var(--ink-soft);
      margin-bottom: 6px;
    }

    .stat-grid strong {
      font-size: 1.6rem;
    }

    .actions {
      display: grid;
      gap: 10px;
    }

    button {
      border: 0;
      border-radius: 999px;
      padding: 12px 16px;
      color: white;
      background: linear-gradient(135deg, var(--accent), var(--accent-strong));
    }

    .feature-list {
      margin: 0;
      padding-left: 18px;
      line-height: 1.7;
    }

    .history-list {
      display: grid;
      gap: 12px;
    }

    @media (max-width: 900px) {
      .dashboard-grid {
        grid-template-columns: 1fr;
      }

      .panel-wide {
        grid-column: span 1;
      }

      .stat-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `
})
export class DashboardPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly stats = computed(() => {
    const totals = this.store.totalAttributes();

    return [
      { label: 'Speed', value: totals.speed },
      { label: 'Brawn', value: totals.brawn },
      { label: 'Magic', value: totals.magic },
      { label: 'Armour', value: totals.armour },
      { label: 'Health', value: totals.health }
    ];
  });
}
