import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppDownload } from '../../core/app-download/app-download.service';
import { GlamroDataSource } from '../../core/data/glamro-data-source';
import { FormatPipe, LocalizePathPipe } from '../../core/i18n/i18n.pipes';
import { I18n } from '../../core/i18n/i18n.service';
import { ServiceCategory } from '../../core/models/glamro.models';
import { SeoService } from '../../core/seo/seo.service';
import { asyncState } from '../../core/utils/async-state';
import { AppFinalCta } from '../../shared/components/app-promo/app-final-cta';
import { Breadcrumbs } from '../../shared/components/breadcrumbs/breadcrumbs';
import { Icon } from '../../shared/components/icon/icon';
import { Media } from '../../shared/components/media/media';

/** Servizi (mockup) : un encadré par catégorie avec ce qui est inclus, « Prenota nell'app » et la page détaillée. */
@Component({
  selector: 'app-services-page',
  imports: [RouterLink, LocalizePathPipe, FormatPipe, AppFinalCta, Breadcrumbs, Icon, Media],
  template: `
    @let d = i18n.d();
    @let t = d.services;
    @let lang = i18n.lang();
    <div class="page-head">
      <div class="container">
        <app-breadcrumbs [items]="crumbs" />
        <p class="eyebrow">{{ d.nav.services }}</p>
        <h1>{{ t.title }}</h1>
        <p class="lead">{{ t.lead }}</p>
      </div>
    </div>

    <section class="section section--tight-top" aria-labelledby="list-title">
      <div class="container">
        <h2 id="list-title" class="visually-hidden">{{ t.listTitle }}</h2>
        @switch (services().status) {
          @case ('error') {
            <p class="alert alert--error" role="alert"><app-icon name="alert" />{{ t.error }}</p>
          }
          @default {
            <!-- Une catégorie par encadré, photo alternativement à gauche et à droite (mockup). -->
            <ul role="list" class="boxes">
              @for (s of services().value; track s.slug; let odd = $odd) {
                <li>
                  <article class="probox" [class.probox--reverse]="odd" [attr.aria-labelledby]="'svc-' + s.slug">
                    <app-media class="probox__media" [src]="s.image?.src" [alt]="s.image?.alt ?? ''" [position]="s.image?.position"
                               icon="scissors" sizes="(min-width: 940px) 48vw, 100vw" />
                    <div class="probox__body">
                      <p class="eyebrow">{{ s.name }}</p>
                      <h3 class="box-title" [id]="'svc-' + s.slug">
                        <a [routerLink]="['/servizi', s.slug] | lp: lang">{{ d.serviceDetail.title | fmt: { label: s.professionalLabel } }}</a>
                      </h3>
                      <p class="muted box-intro">{{ s.intro }}</p>
                      <ul class="check-list">
                        @for (item of s.includes; track item) {
                          <li>{{ item }}</li>
                        }
                      </ul>
                      @if (s.conditions.length) {
                        <p class="small muted">{{ s.conditions.join(' ') }}</p>
                      }
                      <div class="box-actions">
                        <a class="btn btn--primary" [href]="download.href()" rel="noopener" [attr.target]="download.target()"
                           (click)="download.handleClick($event, 'services_' + s.slug)">
                          {{ t.bookCta }}
                          @if (download.storeUrl()) {
                            <span class="visually-hidden">{{ d.common.newTab }}</span>
                          }
                        </a>
                        <a class="btn btn--outline" [routerLink]="['/servizi', s.slug] | lp: lang">
                          {{ t.moreCta }}<span class="visually-hidden">: {{ s.name }}</span>
                        </a>
                      </div>
                    </div>
                  </article>
                </li>
              }
            </ul>
          }
        }
      </div>
    </section>

    <app-final-cta placement="services_final" />
  `,
  styles: `
    .section--tight-top { padding-top: clamp(1.5rem, 1rem + 2vw, 3rem); }
    .boxes { display: grid; gap: 1.2rem; margin: 0; padding: 0; list-style: none; }
    .box-title { margin: 0; font-size: clamp(1.6rem, 1.2rem + 1.9vw, 2.7rem); line-height: 1.05; }
    .box-title a { color: inherit; text-decoration: none; }
    .box-title a:hover { color: var(--c-accent); }
    .box-intro { margin: 1rem 0 0; }
    .box-actions { display: flex; flex-wrap: wrap; gap: .75rem; margin-top: 1.4rem; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicesPage {
  protected readonly i18n = inject(I18n);
  protected readonly download = inject(AppDownload);
  protected readonly services = asyncState<ServiceCategory[]>(inject(GlamroDataSource).getServices(), []);
  protected readonly crumbs = [
    { label: this.i18n.d().common.home, path: '/' },
    { label: this.i18n.d().nav.services, path: '/servizi' },
  ];

  constructor() {
    const t = this.i18n.d().services;
    inject(SeoService).set({
      title: this.i18n.d().seo.servicesTitle,
      rawTitle: true,
      description: t.seoDescription,
      path: '/servizi',
      breadcrumbs: this.crumbs,
    });
  }
}
