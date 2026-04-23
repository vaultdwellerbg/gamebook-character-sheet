import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EquippedItem } from '../../core/models/hero.models';
import { HeroStoreService } from '../../core/services/hero-store.service';

@Component({
  selector: 'app-equipment-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './equipment-page.component.html',
  styleUrl: './equipment-page.component.css'
})
export class EquipmentPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly selectedBonusBySlot = signal<Partial<Record<string, string>>>({});

  protected readonly slots = computed(() =>
    Object.entries(this.store.hero().equipment.slots).map(([slot, item]) => {
      const attachedIds = new Set((item?.socketBonuses ?? []).map((bonus) => bonus.id));
      const availableBonuses = this.store.socketBonusOptions().filter((bonus) => !attachedIds.has(bonus.id));

      return {
        key: slot,
        label: slot.replace('-', ' '),
        itemName: item?.name ?? 'Empty slot',
        item,
        socketBonuses: item?.socketBonuses ?? [],
        availableBonuses,
        summary: item
          ? `Bonuses: ${this.buildSummary(item)}`
          : 'Ready for a matching piece of equipment.'
      };
    })
  );

  protected updateSelection(slot: string, bonusId: string): void {
    this.selectedBonusBySlot.update((state) => ({ ...state, [slot]: bonusId }));
  }

  protected attachSelectedBonus(slot: string): void {
    const slotState = this.slots().find((entry) => entry.key === slot);
    const selectedBonusId = this.selectedBonusBySlot()[slot] ?? slotState?.availableBonuses[0]?.id;

    if (!selectedBonusId) {
      return;
    }

    this.store.attachSocketBonus(slot, selectedBonusId);
  }

  protected removeBonus(slot: string, bonusId: string): void {
    this.store.removeSocketBonus(slot, bonusId);
  }

  private buildSummary(item: EquippedItem): string {
    const directBonuses = Object.entries(item.bonuses ?? {}).map(([key, value]) => `${key} +${value}`);
    const socketBonuses = (item.socketBonuses ?? []).flatMap((bonus) =>
      Object.entries(bonus.attributeBonuses ?? {}).map(([key, value]) => `${key} +${value}`)
    );
    const abilityBonuses = [
      ...item.grantedAbilityIds,
      ...(item.socketBonuses ?? []).flatMap((bonus) => bonus.grantedAbilityIds ?? [])
    ].map((abilityId) => `ability ${abilityId}`);

    return [...directBonuses, ...socketBonuses, ...abilityBonuses].join(', ') || 'none';
  }
}
