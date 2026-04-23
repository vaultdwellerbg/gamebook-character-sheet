import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeroStoreService } from '../../core/services/hero-store.service';

@Component({
  selector: 'app-character-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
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
}
