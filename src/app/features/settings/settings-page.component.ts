import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeroStoreService } from '../../core/services/hero-store.service';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="settings-grid">
      <article class="card">
        <p class="section-label">Local Storage</p>
        <h2>Autosave is on</h2>
        <p>The app stores the hero sheet in browser storage after each meaningful update.</p>
      </article>

      <article class="card">
        <p class="section-label">Export</p>
        <p>Download the current hero sheet as formatted JSON for backup or migration.</p>
        <button type="button" (click)="downloadExport()">Download JSON</button>
      </article>

      <article class="card">
        <p class="section-label">Import</p>
        <p>Paste a previously exported hero JSON payload, then import it into the current save slot.</p>
        <textarea [(ngModel)]="importText" rows="9" placeholder="Paste hero JSON here"></textarea>
        <div class="button-row">
          <button type="button" (click)="importFromText()">Import JSON</button>
          <button type="button" class="secondary" (click)="clearImport()">Clear</button>
        </div>
        @if (message(); as notice) {
          <p class="notice">{{ notice }}</p>
        }
      </article>

      <article class="card">
        <p class="section-label">Reset</p>
        <p>Use this while scaffolding to restore the seeded traveller profile.</p>
        <button type="button" class="secondary" (click)="store.resetHero()">Reset hero</button>
      </article>

      <article class="card card-wide">
        <p class="section-label">Roadmap Notes</p>
        <ul>
          <li>Phase 2 now includes generated glossary data and JSON import/export.</li>
          <li>Combat tracking remains a later build.</li>
          <li>Cloud sync is intentionally out of scope for now.</li>
        </ul>
      </article>
    </section>
  `,
  styles: `
    .settings-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
    }

    .card {
      border-radius: var(--radius-xl);
      background: var(--surface);
      border: 1px solid var(--line);
      padding: 22px;
      box-shadow: var(--shadow);
    }

    .card-wide {
      grid-column: span 2;
    }

    .section-label {
      margin: 0 0 12px;
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 0.74rem;
      color: var(--ink-soft);
    }

    textarea {
      width: 100%;
      resize: vertical;
      border-radius: 16px;
      border: 1px solid var(--line);
      padding: 14px;
      background: rgba(255, 251, 242, 0.9);
      min-height: 180px;
      margin: 12px 0;
    }

    .button-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }

    button {
      border: 0;
      border-radius: 999px;
      padding: 12px 16px;
      color: white;
      background: linear-gradient(135deg, var(--accent), var(--accent-strong));
    }

    .secondary {
      background: rgba(51, 37, 26, 0.88);
    }

    .notice {
      margin: 12px 0 0;
      color: var(--ink-soft);
    }

    ul {
      margin: 0;
      padding-left: 18px;
      line-height: 1.7;
    }

    @media (max-width: 900px) {
      .settings-grid {
        grid-template-columns: 1fr;
      }

      .card-wide {
        grid-column: span 1;
      }
    }
  `
})
export class SettingsPageComponent {
  protected readonly store = inject(HeroStoreService);
  protected importText = '';
  protected readonly message = signal('');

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
    const result = this.store.importHero(this.importText);
    this.message.set(result.ok ? 'Hero JSON imported successfully.' : result.message);
  }

  protected clearImport(): void {
    this.importText = '';
    this.message.set('');
  }
}
