import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HeroStoreService } from '../../core/services/hero-store.service';
import { getControlValue } from '../../core/utils/dom-event-value';

@Component({
  selector: 'app-character-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  templateUrl: './character-page.component.html',
  styleUrl: './character-page.component.css'
})
export class CharacterPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly attributeKeys: Array<'speed' | 'brawn' | 'magic' | 'armour'> = [
    'speed',
    'brawn',
    'magic',
    'armour'
  ];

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
}
