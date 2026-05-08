import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HeroStoreService } from '../../core/services/hero-store.service';
import { getControlValue } from '../../core/utils/dom-event-value';

@Component({
  selector: 'app-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.css'
})
export class SettingsPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected readonly importText = signal('');
  protected readonly message = signal('');

  protected updateImportText(event: Event): void {
    this.importText.set(getControlValue(event));
  }

  protected downloadExport(): void {
    const json = this.store.exportHero();

    if (typeof document === 'undefined') {
      this.message.set('Export is only available in the browser.');
      return;
    }

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hero-sheet.json';
    link.click();
    URL.revokeObjectURL(url);
    this.message.set('Hero JSON exported.');
  }

  protected importFromText(): void {
    const result = this.store.importHero(this.importText());
    this.message.set(result.ok ? 'Hero JSON imported successfully.' : result.message);
  }

  protected clearImport(): void {
    this.importText.set('');
    this.message.set('');
  }
}
