import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HeroStoreService } from './core/services/hero-store.service';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly links = [
    { label: 'Character', path: '/character' },
    { label: 'Equipment', path: '/equipment' },
    { label: 'Backpack', path: '/backpack' },
    { label: 'Stash', path: '/stash' },
    { label: 'Abilities', path: '/abilities' },
    { label: 'Combat', path: '/combat' },
    { label: 'History', path: '/history' },
    { label: 'Settings', path: '/settings' }
  ];
}
