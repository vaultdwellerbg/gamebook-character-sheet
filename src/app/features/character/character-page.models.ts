import { type AttributeBlock, type CoreAttributeKey } from '../../core/models/hero.models';

export const ATTRIBUTE_KEYS: readonly CoreAttributeKey[] = ['speed', 'brawn', 'magic', 'armour'];

export interface AttributeCardView {
  key: CoreAttributeKey;
  base: number;
  bonus: number;
  total: number;
  canDecrease: boolean;
  bonusHint?: string;
  tooltipId?: string;
}

export function buildAttributeCards(
  heroAttributes: AttributeBlock,
  bonusTotals: Record<CoreAttributeKey, number>
): AttributeCardView[] {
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
}
