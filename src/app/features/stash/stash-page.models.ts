import { StashEntry } from '../../core/models/hero.models';

export interface StashDisplaySlot {
  index: number;
  entry: StashEntry | null;
  name: string;
  category: string;
  details: string[];
  canReequip: boolean;
  disabledReason: string | null;
}
