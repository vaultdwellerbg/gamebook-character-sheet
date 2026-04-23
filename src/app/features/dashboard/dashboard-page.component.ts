import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { HeroStoreService } from '../../core/services/hero-store.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.css'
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
