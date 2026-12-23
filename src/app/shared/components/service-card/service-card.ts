import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormatPipe, LocalizePathPipe } from '../../../core/i18n/i18n.pipes';
import { I18n } from '../../../core/i18n/i18n.service';
import { ServiceCategory } from '../../../core/models/glamro.models';
import { Media } from '../media/media';

/** Carte carrée d'une catégorie de service (mockup), liée à sa page /servizi/:slug. */
@Component({
  selector: 'app-service-card',
  imports: [RouterLink, Media, LocalizePathPipe, FormatPipe],
  template: `
    @let s = service();
    <app-media class="sc__img" [src]="s.image?.src" [alt]="s.image?.alt ?? ''" [position]="s.image?.position" icon="scissors"
               [placeholderLabel]="i18n.d().placeholders.service | fmt: { label: s.professionalLabel }"
               sizes="(min-width: 1100px) 25vw, 50vw" />
    <div class="sc__body">
      <h3 class="sc__title">
        <a [routerLink]="['/servizi', s.slug] | lp: i18n.lang()">{{ s.name }}</a>
      </h3>
      <p class="sc__desc">{{ s.shortDescription }}</p>
    </div>
  `,
  // Carte carrée du mockup : photo plein cadre, dégradé sombre en bas, texte par-dessus.
  styles: `
    :host {
      position: relative; display: block; aspect-ratio: 1; overflow: hidden; isolation: isolate;
      border-radius: var(--radius-l);
    }
    .sc__img { position: absolute !important; inset: 0; z-index: -2; transition: transform .5s var(--ease); }
    :host(:hover) .sc__img { transform: scale(1.04); }
    :host::before {
      content: ''; position: absolute; inset: 0; z-index: -1;
      background: linear-gradient(0deg, rgba(10, 10, 10, .92) 0%, rgba(10, 10, 10, .1) 55%);
    }
    :host(:focus-within) { outline: 3px solid var(--c-accent); outline-offset: 3px; }
    .sc__body { position: absolute; inset: auto 0 0 0; padding: 1.3rem; }
    .sc__title { margin: 0 0 .35rem; font-family: var(--font-display); font-weight: 400; font-size: 1.5rem; line-height: 1.1; }
    .sc__title a { color: var(--c-text); text-decoration: none; }
    .sc__title a:focus-visible { outline: none; }
    .sc__title a::after { content: ''; position: absolute; inset: 0; }
    .sc__desc { margin: 0; color: #d9d8d2; font-size: .9rem; }
    @media (max-width: 700px) {
      .sc__body { padding: .9rem; }
      .sc__title { font-size: 1.15rem; }
      .sc__desc { font-size: .8rem; }
    }
    @media (prefers-reduced-motion: reduce) {
      .sc__img { transition: none; }
      :host(:hover) .sc__img { transform: none; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServiceCard {
  readonly service = input.required<ServiceCategory>();
  protected readonly i18n = inject(I18n);
}
