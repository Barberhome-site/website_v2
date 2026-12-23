import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { I18n } from '../../../core/i18n/i18n.service';
import { StoreButtons } from '../store-buttons/store-buttons';

/**
 * Section finale du mockup : « Il tuo prossimo appuntamento viene da te. », explication, badges.
 * Elle porte `data-app-download` : sur ordinateur, « Scarica l'app » (header, menu, barre du bas)
 * fait défiler jusqu'ici plutôt que jusqu'au footer.
 */
@Component({
  selector: 'app-final-cta',
  imports: [StoreButtons],
  template: `
    @let t = i18n.d();
    <section class="section final" [attr.aria-labelledby]="headingId" data-app-download tabindex="-1">
      <div class="container">
        <h2 [id]="headingId" class="final__title">{{ t.appCta.title }}</h2>
        <p class="lead final__lead">{{ t.brand.explanation }}</p>
        <app-store-buttons app="client" [placement]="placement()" />
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .final:focus { outline: none; }
    .final__title {
      margin: 0 0 1.6rem; max-width: 14ch;
      font-size: clamp(2rem, 1.3rem + 3.4vw, 4rem); text-transform: uppercase;
    }
    .final__lead { margin: 0 0 1.8rem; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppFinalCta {
  protected readonly i18n = inject(I18n);
  readonly placement = input('final_cta');
  protected readonly headingId = 'scarica-app-title';
}
