import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { LocalizePathPipe } from '../../core/i18n/i18n.pipes';
import { I18n } from '../../core/i18n/i18n.service';
import { organizationLd } from '../../core/seo/json-ld';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/components/breadcrumbs/breadcrumbs';
import { AppFinalCta } from '../../shared/components/app-promo/app-final-cta';
import { Media } from '../../shared/components/media/media';

/** Chi siamo (mockup) : origine, à qui s'adresse GLAMRO, valeurs, données de la société. */
@Component({
  selector: 'app-about-page',
  imports: [RouterLink, LocalizePathPipe, AppFinalCta, Breadcrumbs, Media],
  templateUrl: './about-page.html',
  styleUrl: './about-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPage {
  protected readonly i18n = inject(I18n);
  protected readonly site = SITE;
  protected readonly crumbs = [
    { label: this.i18n.d().common.home, path: '/' },
    { label: this.i18n.d().about.title, path: '/chi-siamo' },
  ];

  constructor() {
    const t = this.i18n.d();
    inject(SeoService).set({
      title: t.seo.aboutTitle,
      rawTitle: true,
      description: t.about.seoDescription,
      path: '/chi-siamo',
      breadcrumbs: this.crumbs,
      jsonLd: [organizationLd(t.brand.promise)],
    });
  }
}
