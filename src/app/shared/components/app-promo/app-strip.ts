import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { StoreButtons } from '../store-buttons/store-buttons';

/**
 * Bande « App GLAMRO » du mockup, entre deux sections : petit titre jaune, phrase, badges des stores.
 * Le petit titre est un nom de marque, identique dans toutes les langues.
 */
@Component({
  selector: 'app-app-strip',
  imports: [StoreButtons],
  template: `
    <div class="container">
      <div class="strip">
        <div>
          <p class="eyebrow strip__eyebrow">App GLAMRO</p>
          <h2 class="strip__title">{{ title() }}</h2>
        </div>
        <app-store-buttons app="client" [placement]="placement()" />
      </div>
    </div>
  `,
  styles: `
    :host { display: block; padding-bottom: clamp(2rem, 1.5rem + 2vw, 3.5rem); }
    .strip {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1.2rem 2rem;
      padding: clamp(1.3rem, 1rem + 1.5vw, 2.2rem);
      border: 1px solid var(--c-border); border-radius: calc(var(--radius-l) + 6px);
      background: linear-gradient(100deg, #17150a, #111 60%);
    }
    .strip__eyebrow { margin-bottom: .5rem; }
    .strip__title { margin: 0; font-size: clamp(1.3rem, 1.1rem + 1vw, 1.9rem); }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppStrip {
  readonly title = input.required<string>();
  readonly placement = input('app_strip');
}
