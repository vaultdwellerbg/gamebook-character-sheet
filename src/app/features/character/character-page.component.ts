import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  signal
} from '@angular/core';
import { HeroStoreService } from '../../core/services/hero-store.service';
import { getControlValue } from '../../core/utils/dom-event-value';
import { HeroCareerInput } from '../../core/models/hero.models';
import { CareerDialogComponent } from './career-dialog.component';
import { buildAttributeCards } from './character-page.models';

@Component({
  selector: 'app-character-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, CareerDialogComponent],
  templateUrl: './character-page.component.html',
  styleUrl: './character-page.component.css'
})
export class CharacterPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly goldInputValue = linkedSignal(() => String(this.store.hero().gold));
  protected readonly codeWordInputValue = signal('');
  protected readonly careerDialogOpen = signal(false);
  protected readonly attributes = computed(() =>
    buildAttributeCards(this.store.hero().attributes, this.store.attributeBonusTotals())
  );

  protected updateHeroName(event: Event): void {
    this.store.updateHeroName(getControlValue(event));
  }

  protected updatePath(event: Event): void {
    const path = getControlValue(event);

    if (path === 'traveller' || path === 'warrior' || path === 'rogue' || path === 'mage') {
      this.store.updatePath(path);
    }
  }

  protected openCareerDialog(): void {
    this.careerDialogOpen.set(true);
  }

  protected closeCareerDialog(): void {
    this.careerDialogOpen.set(false);
  }

  protected saveCareer(input: HeroCareerInput): void {
    this.store.setCareer(input);
    this.closeCareerDialog();
  }

  protected clearCareer(): void {
    this.store.clearCareer();
    this.closeCareerDialog();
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

  protected updateCodeWordInput(event: Event): void {
    this.codeWordInputValue.set(getControlValue(event));
  }

  protected addCodeWord(input?: HTMLInputElement): void {
    if (!this.store.addCodeWord(this.codeWordInputValue())) {
      return;
    }

    this.codeWordInputValue.set('');

    if (input) {
      input.value = '';
    }
  }

  protected removeCodeWord(codeWord: string): void {
    this.store.removeCodeWord(codeWord);
  }

  protected updateNotes(event: Event): void {
    this.store.updateHeroNotes(getControlValue(event));
  }
}
