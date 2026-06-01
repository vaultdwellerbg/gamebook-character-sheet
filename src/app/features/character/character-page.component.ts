import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { CoreAttributeKey } from '../../core/models/hero.models';
import { HeroStoreService } from '../../core/services/hero-store.service';
import { getControlValue } from '../../core/utils/dom-event-value';

const ATTRIBUTE_KEYS: readonly CoreAttributeKey[] = ['speed', 'brawn', 'magic', 'armour'];

interface AttributeCardView {
  key: CoreAttributeKey;
  base: number;
  bonus: number;
  total: number;
  canDecrease: boolean;
  bonusHint?: string;
  tooltipId?: string;
}

@Component({
  selector: 'app-character-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  templateUrl: './character-page.component.html',
  styleUrl: './character-page.component.css'
})
export class CharacterPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly goldInputValue = linkedSignal(() => String(this.store.hero().gold));
  protected readonly attributes = computed<AttributeCardView[]>(() => {
    const heroAttributes = this.store.hero().attributes;
    const bonusTotals = this.store.attributeBonusTotals();

    return ATTRIBUTE_KEYS.map((key) => {
      const base = heroAttributes[key];
      const bonus = bonusTotals[key];

      return {
        key,
        base,
        bonus,
        total: base + bonus,
        canDecrease: base > 0,
        bonusHint: bonus > 0 ? `${base} base + ${bonus} bonus` : undefined,
        tooltipId: bonus > 0 ? `${key}-bonus-tooltip` : undefined
      };
    });
  });

  protected updatePath(event: Event): void {
    const path = getControlValue(event);

    if (path === 'traveller' || path === 'warrior' || path === 'rogue' || path === 'mage') {
      this.store.updatePath(path);
    }
  }

  protected updateCareer(event: Event): void {
    const careerId = getControlValue(event);
    this.store.updateCareer(careerId || undefined);
  }

  protected updateGoldInput(event: Event): void {
    this.goldInputValue.set(getControlValue(event));
  }

  protected applyGoldInput(input?: HTMLInputElement): void {
    const inputValue = this.goldInputValue().trim();
    const parsedGold = inputValue ? Number(inputValue) : Number.NaN;

    if (Number.isFinite(parsedGold)) {
      this.store.setGold(parsedGold);
    }

    const resetValue = String(this.store.hero().gold);
    this.goldInputValue.set(resetValue);

    if (input) {
      input.value = resetValue;
    }
  }
}
