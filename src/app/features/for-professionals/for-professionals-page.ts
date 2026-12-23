import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../core/analytics/analytics.service';
import { SITE, whatsappLink } from '../../core/config/site.config';
import { LocalizePathPipe } from '../../core/i18n/i18n.pipes';
import { I18n } from '../../core/i18n/i18n.service';
import { faqLd } from '../../core/seo/json-ld';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/components/breadcrumbs/breadcrumbs';
import { FaqList } from '../../shared/components/faq-list/faq-list';
import { Icon } from '../../shared/components/icon/icon';
import { Media } from '../../shared/components/media/media';
import { StoreButtons } from '../../shared/components/store-buttons/store-buttons';

/**
 * Per professionisti (mockup) : ouverture avec le logo GLAMRO Pro et les stores de l'app Pro, bande jaune
 * (100 %, 0 €, Tu), six points qui s'ouvrent au survol, au toucher ou au clavier, quatre étapes pour entrer
 * (WhatsApp, Fiscozen), questions des professionnels, stores en bas. Pas de candidature sur le site :
 * tout passe par l'app GLAMRO Pro.
 */
@Component({
  selector: 'app-for-professionals-page',
  imports: [RouterLink, LocalizePathPipe, Breadcrumbs, FaqList, Icon, Media, StoreButtons],
  templateUrl: './for-professionals-page.html',
  styleUrl: './for-professionals-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForProfessionalsPage {
  private readonly analytics = inject(AnalyticsService);
  protected readonly i18n = inject(I18n);
  protected readonly site = SITE;
  protected readonly crumbs = [
    { label: this.i18n.d().common.home, path: '/' },
    { label: this.i18n.d().nav.pros, path: '/per-professionisti' },
  ];

  /** Points ouverts par un clic (le survol et le focus les ouvrent aussi, en CSS). */
  protected readonly opened = signal<ReadonlySet<number>>(new Set());

  protected readonly whatsappHref = whatsappLink(this.i18n.d().pro.whatsappMessage);

  constructor() {
    const t = this.i18n.d().pro;
    inject(SeoService).set({
      title: t.seoTitle,
      rawTitle: true,
      description: t.seoDescription,
      path: '/per-professionisti',
      breadcrumbs: this.crumbs,
      jsonLd: [faqLd(t.faqs)],
    });
  }

  protected toggle(index: number): void {
    const next = new Set(this.opened());
    if (next.has(index)) {
      next.delete(index);
    } else {
      next.add(index);
    }
    this.opened.set(next);
  }

  protected track(channel: 'whatsapp' | 'fiscozen'): void {
    if (channel === 'whatsapp') {
      this.analytics.track('support_click', { channel: 'whatsapp', placement: 'pro_page' });
    } else {
      this.analytics.track('pro_cta_click', { placement: 'pro_fiscozen' });
    }
  }
}
