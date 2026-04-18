import { Component, computed, inject } from '@angular/core';
import { HeroStoreService } from '../../core/services/hero-store.service';

@Component({
  selector: 'app-equipment-page',
  standalone: true,
  template: `
    <section class="equipment-grid">
      @for (slot of slots(); track slot.label) {
        <article class="card slot-card">
          <p class="slot-name">{{ slot.label }}</p>
          <strong>{{ slot.itemName }}</strong>
          <p>{{ slot.summary }}</p>
        </article>
      }
    </section>
  `,
  styles: `
    .equipment-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }

    .card {
      border-radius: var(--radius-xl);
      background: var(--surface);
      border: 1px solid var(--line);
      padding: 20px;
      box-shadow: var(--shadow);
    }

    .slot-name {
      margin: 0 0 8px;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      font-size: 0.74rem;
      color: var(--ink-soft);
    }

    strong {
      display: block;
      font-size: 1.3rem;
      margin-bottom: 8px;
    }

    p:last-child {
      margin-bottom: 0;
      color: var(--ink-soft);
      line-height: 1.5;
    }

    @media (max-width: 900px) {
      .equipment-grid {
        grid-template-columns: 1fr;
      }
    }
  `
})
export class EquipmentPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly slots = computed(() =>
    Object.entries(this.store.hero().equipment.slots).map(([slot, item]) => ({
      label: slot.replace('-', ' '),
      itemName: item?.name ?? 'Empty slot',
      summary: item
        ? `Bonuses: ${Object.entries(item.bonuses ?? {})
            .map(([key, value]) => `${key} +${value}`)
            .join(', ') || 'none'}`
        : 'Ready for a matching piece of equipment.'
    }))
  );
}
