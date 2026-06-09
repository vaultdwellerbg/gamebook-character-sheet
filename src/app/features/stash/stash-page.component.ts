import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { getEquipmentSlotLabel } from '../../core/models/equipment-slots';
import { StashEntry } from '../../core/models/hero.models';
import { HeroStoreService } from '../../core/services/hero-store.service';
import { StashDisplaySlot } from './stash-page.models';

@Component({
  selector: 'app-stash-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stash-page.component.html',
  styleUrl: './stash-page.component.css'
})
export class StashPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly message = signal<string | null>(null);
  protected readonly displaySlots = computed<StashDisplaySlot[]>(() =>
    Array.from({ length: this.store.maxStashItems }, (_, index) => {
      const entry = this.store.hero().stash[index] ?? null;

      if (!entry) {
        return {
          index: index + 1,
          entry,
          name: 'Empty',
          category: 'Safe house space',
          details: ['Free object slot'],
          canReequip: false,
          disabledReason: null
        };
      }

      return {
        index: index + 1,
        entry,
        name: entry.item.name,
        category: entry.itemType === 'equipment' ? 'Equipment' : 'Backpack',
        details: this.describeEntry(entry),
        canReequip: this.canReequip(entry),
        disabledReason: this.disabledReason(entry)
      };
    })
  );

  protected reequipEntry(stashId: string): void {
    const result = this.store.reequipStashItem(stashId);
    this.message.set(result.ok ? 'Item re-equipped from the safe house.' : result.message);
  }

  protected deleteEntry(stashId: string): void {
    const result = this.store.deleteStashItem(stashId);
    this.message.set(result.ok ? 'Item deleted from the safe house.' : result.message);
  }

  private describeEntry(entry: StashEntry): string[] {
    if (entry.itemType === 'backpack') {
      const uses =
        entry.item.kind === 'consumable' && entry.item.charges !== undefined
          ? ` · ${entry.item.charges} use`
          : '';
      return [
        `Backpack · ${entry.item.kind}${uses}`,
        this.describeBackpackAbilities(entry.item),
        entry.item.notes
      ].filter((detail): detail is string => Boolean(detail));
    }

    return [
      `Equipment · ${getEquipmentSlotLabel(entry.item.slot)}`,
      `Bonuses: ${this.describeEquipmentBonuses(entry.item)}`,
      entry.item.notes
    ].filter((detail): detail is string => Boolean(detail));
  }

  private describeEquipmentBonuses(
    item: Extract<StashEntry, { itemType: 'equipment' }>['item']
  ): string {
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

  private canReequip(entry: StashEntry): boolean {
    return entry.itemType === 'equipment' || this.store.backpackSlotsRemaining() > 0;
  }

  private describeBackpackAbilities(
    item: Extract<StashEntry, { itemType: 'backpack' }>['item']
  ): string {
    const abilityNames = this.store
      .abilities()
      .filter((ability) => item.grantedAbilityIds.includes(ability.id))
      .map((ability) => ability.name);

    return abilityNames.length ? `Abilities: ${abilityNames.join(', ')}` : '';
  }

  private disabledReason(entry: StashEntry): string | null {
    if (entry.itemType === 'backpack' && this.store.backpackSlotsRemaining() === 0) {
      return 'Backpack is full.';
    }

    return null;
  }
}
