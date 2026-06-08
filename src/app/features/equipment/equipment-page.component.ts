import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  EQUIPMENT_SLOT_DEFINITIONS,
  type EquipmentSlotKey
} from '../../core/models/equipment-slots';
import { EquipmentItemInput, EquippedItem } from '../../core/models/hero.models';
import { HeroStoreService } from '../../core/services/hero-store.service';
import { getControlValue } from '../../core/utils/dom-event-value';
import { EquipmentItemDialogComponent } from './equipment-item-dialog.component';

@Component({
  selector: 'app-equipment-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EquipmentItemDialogComponent],
  templateUrl: './equipment-page.component.html',
  styleUrl: './equipment-page.component.css'
})
export class EquipmentPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly selectedBonusBySlot = signal<Partial<Record<EquipmentSlotKey, string>>>({});
  protected readonly editingSlot = signal<EquipmentSlotKey | null>(null);
  protected readonly stashMessage = signal<string | null>(null);

  protected readonly slots = computed(() =>
    EQUIPMENT_SLOT_DEFINITIONS.map(({ key, label }) => {
      const item = this.store.hero().equipment.slots[key];

      return {
        key,
        label,
        itemName: item?.name ?? 'Empty slot',
        item,
        socketBonuses: item?.socketBonuses ?? [],
        availableBonuses: this.store
          .socketBonusOptions()
          .filter(
            (bonus) => !(item?.socketBonuses ?? []).some((attached) => attached.id === bonus.id)
          ),
        summary: item
          ? `Bonuses: ${buildSummary(item)}`
          : 'Ready for a matching piece of equipment.'
      };
    })
  );
  protected readonly activeSlot = computed(
    () => this.slots().find((slot) => slot.key === this.editingSlot()) ?? null
  );

  protected openItemDialog(slot: EquipmentSlotKey): void {
    this.editingSlot.set(slot);
  }

  protected closeItemDialog(): void {
    this.editingSlot.set(null);
  }

  protected saveItem(input: EquipmentItemInput): void {
    const slot = this.editingSlot();

    if (slot && this.store.saveEquippedItem(slot, input)) {
      this.closeItemDialog();
    }
  }

  protected unequipItem(slot: EquipmentSlotKey): void {
    this.store.unequipItem(slot);
  }

  protected stashItem(slot: EquipmentSlotKey): void {
    const result = this.store.stashEquipmentItem(slot);
    this.stashMessage.set(result.ok ? 'Item stored in the safe house.' : result.message);
  }

  protected updateSelection(slot: EquipmentSlotKey, bonusId: string): void {
    this.selectedBonusBySlot.update((state) => ({ ...state, [slot]: bonusId }));
  }

  protected attachSelectedBonus(slot: EquipmentSlotKey): void {
    const slotState = this.slots().find((entry) => entry.key === slot);
    const selectedBonusId = this.selectedBonusBySlot()[slot] ?? slotState?.availableBonuses[0]?.id;

    if (selectedBonusId) {
      this.store.attachSocketBonus(slot, selectedBonusId);
    }
  }

  protected removeBonus(slot: EquipmentSlotKey, bonusId: string): void {
    this.store.removeSocketBonus(slot, bonusId);
  }

  protected selectedBonusId(slot: EquipmentSlotKey, fallbackBonusId: string): string {
    return this.selectedBonusBySlot()[slot] ?? fallbackBonusId;
  }

  protected updateSelectionFromEvent(slot: EquipmentSlotKey, event: Event): void {
    this.updateSelection(slot, getControlValue(event));
  }
}

function buildSummary(item: EquippedItem): string {
  const directBonuses = Object.entries(item.bonuses ?? {}).map(
    ([key, value]) => `${key} +${value}`
  );
  const socketBonuses = (item.socketBonuses ?? []).flatMap((bonus) =>
    Object.entries(bonus.attributeBonuses ?? {}).map(([key, value]) => `${key} +${value}`)
  );
  const abilityBonuses = [
    ...item.grantedAbilityIds,
    ...(item.socketBonuses ?? []).flatMap((bonus) => bonus.grantedAbilityIds ?? [])
  ].map((abilityId) => `ability ${abilityId}`);

  return [...directBonuses, ...socketBonuses, ...abilityBonuses].join(', ') || 'none';
}
