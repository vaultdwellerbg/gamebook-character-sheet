import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeroStoreService } from '../../core/services/hero-store.service';

@Component({
  selector: 'app-character-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-grid">
      <article class="card">
        <p class="section-label">Path & Career</p>
        <div class="stack">
          <label>
            <span>Path</span>
            <select [ngModel]="store.hero().path" (ngModelChange)="store.updatePath($event)">
              <option value="traveller">Traveller</option>
              <option value="warrior">Warrior</option>
              <option value="rogue">Rogue</option>
              <option value="mage">Mage</option>
            </select>
          </label>

          <label>
            <span>Career</span>
            <select [ngModel]="store.hero().careerId" (ngModelChange)="store.updateCareer($event || undefined)">
              <option [ngValue]="undefined">No career</option>
              @for (career of store.availableCareers(); track career.id) {
                <option [ngValue]="career.id">{{ career.name }}</option>
              }
            </select>
          </label>

          @if (store.currentCareerAbilities().length) {
            <div class="career-abilities">
              <strong>Current Career Abilities</strong>
              <ul>
                @for (ability of store.currentCareerAbilities(); track ability.id) {
                  <li>{{ ability.name }} · {{ ability.type }}</li>
                }
              </ul>
            </div>
          } @else {
            <p class="hint">Traveller heroes do not have career abilities yet.</p>
          }
        </div>
      </article>

      <article class="card card-wide">
        <p class="section-label">Attributes</p>
        <div class="attributes">
          @for (key of attributeKeys; track key) {
            <article>
              <header>
                <span>{{ key | titlecase }}</span>
                <strong>{{ store.hero().attributes[key] }}</strong>
              </header>
              <div class="controls">
                <button type="button" (click)="store.adjustAttribute(key, -1)">-</button>
                <button type="button" (click)="store.adjustAttribute(key, 1)">+</button>
              </div>
            </article>
          }

          <article class="health-card">
            <header>
              <span>Health</span>
              <strong>{{ store.hero().attributes.health.current }}/{{ store.hero().attributes.health.max }}</strong>
            </header>
            <div class="controls">
              <button type="button" (click)="store.adjustHealth(-1)">-1</button>
              <button type="button" (click)="store.adjustHealth(1)">+1</button>
            </div>
          </article>
        </div>
      </article>
    </section>
  `,
  styles: `
    .page-grid {
      display: grid;
      grid-template-columns: 1fr 2fr;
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
      min-width: 0;
    }

    .section-label {
      margin: 0 0 12px;
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 0.74rem;
      color: var(--ink-soft);
    }

    .stack,
    .controls {
      display: grid;
      gap: 10px;
    }

    label span {
      display: block;
      margin-bottom: 6px;
      color: var(--ink-soft);
    }

    select,
    button {
      border-radius: 12px;
      border: 1px solid var(--line);
      padding: 12px 14px;
      background: var(--surface-strong);
    }

    .career-abilities {
      margin-top: 8px;
      padding: 14px;
      border-radius: var(--radius-md);
      background: rgba(255, 251, 242, 0.75);
      border: 1px solid var(--line);
    }

    .career-abilities strong {
      display: block;
      margin-bottom: 8px;
      font-size: 1rem;
    }

    .career-abilities ul {
      margin: 0;
      padding-left: 18px;
      line-height: 1.6;
    }

    .hint {
      margin: 0;
      color: var(--ink-soft);
    }

    .attributes {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }

    .attributes article {
      border-radius: var(--radius-md);
      border: 1px solid var(--line);
      padding: 16px;
      background: rgba(255, 251, 242, 0.7);
    }

    header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 12px;
    }

    strong {
      font-size: 1.5rem;
    }

    .controls {
      grid-template-columns: repeat(2, 1fr);
    }

    .health-card {
      grid-column: span 3;
    }

    @media (max-width: 900px) {
      .page-grid,
      .attributes {
        grid-template-columns: 1fr;
      }

      .health-card {
        grid-column: span 1;
      }
    }
  `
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
