import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { BackpackItem, BackpackItemInput } from '../../core/models/hero.models';
import { HeroStoreService } from '../../core/services/hero-store.service';
import { AppIconComponent } from '../../shared/ui/app-icon.component';
import { BackpackItemDialogComponent } from './backpack-item-dialog.component';

@Component({
  selector: 'app-backpack-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AppIconComponent, BackpackItemDialogComponent],
  templateUrl: './backpack-page.component.html',
  styleUrl: './backpack-page.component.css'
})
export class BackpackPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly dialogItemId = signal<string | null>(null);
  protected readonly isAddingItem = signal(false);
  protected readonly stashMessage = signal<string | null>(null);
  protected readonly displaySlots = computed(() =>
    Array.from({ length: 5 }, (_, index) => {
      const item = this.store.hero().backpack[index];
      return {
        index: index + 1,
        itemId: item?.id,
        item,
        name: item?.name ?? 'Empty',
        detail: item ? this.describeBackpackItem(item) : 'Free slot'
      };
    })
  );
  protected readonly editingItem = computed(
    () => this.store.hero().backpack.find((item) => item.id === this.dialogItemId()) ?? null
  );

  protected openAddDialog(): void {
    this.isAddingItem.set(true);
    this.dialogItemId.set(null);
  }

  protected openEditDialog(itemId: string): void {
    this.isAddingItem.set(false);
    this.dialogItemId.set(itemId);
  }

  protected closeDialog(): void {
    this.isAddingItem.set(false);
    this.dialogItemId.set(null);
  }

  protected saveItem(input: BackpackItemInput): void {
    const itemId = this.dialogItemId();
    const saved = itemId
      ? this.store.updateBackpackItem(itemId, input)
      : this.store.addBackpackItem(input);

    if (saved) {
      this.closeDialog();
    }
  }

  protected removeItem(itemId: string): void {
    this.store.removeBackpackItem(itemId);
  }

  protected stashItem(itemId: string): void {
    const result = this.store.stashBackpackItem(itemId);
    this.stashMessage.set(result.ok ? 'Item stored in the safe house.' : result.message);
  }

  private describeBackpackItem(item: BackpackItem): string {
    const uses =
      item.kind === 'consumable' && item.charges !== undefined ? `${item.charges} use` : '';
    const abilities = this.describeBackpackAbilities(item);

    return [item.kind, uses, abilities].filter(Boolean).join(' · ');
  }

  private describeBackpackAbilities(item: BackpackItem): string {
    const abilityNames = this.store
      .abilities()
      .filter((ability) => item.grantedAbilityIds.includes(ability.id))
      .map((ability) => ability.name);

    return abilityNames.length ? `abilities: ${abilityNames.join(', ')}` : '';
  }
}
