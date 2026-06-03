import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type AppIconName = 'edit' | 'remove' | 'stash';

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      @switch (name()) {
        @case ('edit') {
          <path d="M4 20h4l10.5-10.5-4-4L4 16v4Z" />
          <path d="m13.5 6.5 4 4" />
        }
        @case ('stash') {
          <path d="M4 9h16" />
          <path d="M6 9v10h12V9" />
          <path d="M8 5h8l2 4H6l2-4Z" />
          <path d="M10 13h4" />
        }
        @case ('remove') {
          <path d="M5 7h14" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
          <path d="M8 7l1-3h6l1 3" />
          <path d="M7 7l1 13h8l1-13" />
        }
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-grid;
      place-items: center;
    }

    svg {
      width: 21px;
      height: 21px;
      fill: none;
      stroke: currentColor;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-width: 2;
    }
  `
})
export class AppIconComponent {
  readonly name = input.required<AppIconName>();
}
