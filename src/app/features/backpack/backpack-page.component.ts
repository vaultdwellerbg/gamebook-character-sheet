import { Component, computed, inject } from '@angular/core';
import { HeroStoreService } from '../../core/services/hero-store.service';

@Component({
  selector: 'app-backpack-page',
  standalone: true,
  template: `
    <section class="wrap">
      <article class="summary-card">
        <p class="section-label">Capacity</p>
        <h2>{{ store.hero().backpack.length }}/5 slots used</h2>
        <p>{{ store.backpackSlotsRemaining() }} slots remaining</p>
      </article>

      <div class="slots">
        @for (slot of displaySlots(); track slot.index) {
          <article class="slot">
            <span class="slot-index">Slot {{ slot.index }}</span>
            <strong>{{ slot.name }}</strong>
            <p>{{ slot.detail }}</p>
          </article>
        }
      </div>
    </section>
  `,
  styles: `
    .summary-card,
    .slot {
      border-radius: var(--radius-xl);
      background: var(--surface);
      border: 1px solid var(--line);
      padding: 20px;
      box-shadow: var(--shadow);
    }

    .section-label,
    .slot-index {
      display: block;
      margin-bottom: 8px;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      font-size: 0.74rem;
      color: var(--ink-soft);
    }

    .slots {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 12px;
      margin-top: 18px;
    }

    strong {
      display: block;
      margin-bottom: 6px;
      font-size: 1.1rem;
    }

    p {
      margin-bottom: 0;
      color: var(--ink-soft);
    }

    @media (max-width: 1100px) {
      .slots {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 640px) {
      .slots {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class BackpackPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly displaySlots = computed(() =>
    Array.from({ length: 5 }, (_, index) => {
      const item = this.store.hero().backpack[index];
      return {
        index: index + 1,
        name: item?.name ?? 'Empty',
        detail: item ? `${item.kind}${item.charges ? ` · ${item.charges} charge` : ''}` : 'Free slot'
      };
    })
  );
}
