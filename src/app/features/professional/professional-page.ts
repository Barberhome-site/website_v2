import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../core/analytics/analytics.service';
import { AppDownload } from '../../core/app-download/app-download.service';
import { FormatPipe, LocalizePathPipe } from '../../core/i18n/i18n.pipes';
import { I18n } from '../../core/i18n/i18n.service';
import { ProfessionalProfile } from '../../core/models/glamro.models';
import { professionalLd } from '../../core/seo/json-ld';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/components/breadcrumbs/breadcrumbs';
import { Icon } from '../../shared/components/icon/icon';
import { Media } from '../../shared/components/media/media';
import { NotFoundView } from '../../shared/components/not-found-view/not-found-view';
import { StoreButtons } from '../../shared/components/store-buttons/store-buttons';

/**
 * Profil professionnel (mockup « Marco ») : une seule action, prenotare nell'app.
 * Sur téléphone, le bouton ouvre le lien public du profil (lien universel : l'app s'ouvre sur le profil si
 * elle est installée, sinon une page mène aux stores) ; sur ordinateur, il fait défiler jusqu'à la bande
 * jaune avec le QR code et les stores. Jamais d'adresse, de nom de famille ni de téléphone du professionnel.
 */
@Component({
  selector: 'app-professional-page',
  imports: [RouterLink, LocalizePathPipe, FormatPipe, Breadcrumbs, Icon, Media, NotFoundView, StoreButtons],
  templateUrl: './professional-page.html',
  styleUrl: './professional-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfessionalPage {
  /** Fourni par professionalResolver. */
  readonly professional = input<ProfessionalProfile | null>(null);

  protected readonly i18n = inject(I18n);
  private readonly seo = inject(SeoService);
  private readonly analytics = inject(AnalyticsService);
  private readonly download = inject(AppDownload);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly availability = computed(() => this.i18n.availability(this.professional()?.nextAvailability));

  /** Téléphone : lien du profil (ou store) ; ordinateur : ancre vers la bande jaune. */
  protected readonly bookHref = computed(() => {
    const mobile = this.download.storeUrl();
    return mobile ? (this.professional()?.bookingUrl ?? mobile) : this.download.href();
  });
  /** Le lien universel s'ouvre dans le même onglet (l'app prend le relais) ; un store, dans un nouvel onglet. */
  protected readonly bookTarget = computed(() =>
    this.download.storeUrl() && !this.professional()?.bookingUrl ? '_blank' : null,
  );

  protected readonly crumbs = computed(() => {
    const p = this.professional();
    return [
      { label: this.i18n.d().common.home, path: '/' },
      ...(p
        ? [
            { label: p.cityName, path: `/dove-siamo/${p.citySlug}` },
            { label: p.displayName, path: p.profileUrl },
          ]
        : []),
    ];
  });

  constructor() {
    effect(() => {
      const p = this.professional();
      if (!p) {
        return;
      }
      const t = this.i18n.d().profile;
      // En allemand, les noms gardent leur majuscule.
      const label = p.specialtyLabel.toLowerCase();
      this.seo.set({
        title: this.i18n.format(t.seoTitle, { name: p.displayName, label, city: p.cityName }),
        description: this.i18n.format(t.seoDescription, { name: p.displayName, label, city: p.cityName, area: p.serviceArea }),
        path: p.profileUrl,
        type: 'profile',
        image: p.profileImage?.src,
        breadcrumbs: this.crumbs(),
        jsonLd: [professionalLd(p, this.i18n.lang())],
      });
    });

    effect(() => {
      const id = this.professional()?.professionalId;
      if (id && this.isBrowser) {
        this.analytics.track('view_professional', { professional_id: id });
      }
    });
  }

  protected onBook(event: MouseEvent, placement: string): void {
    this.download.handleClick(event, placement);
  }

  /** « 45 min · da 45,00 € » (les éléments inconnus sont omis). */
  protected details(minutes: number | null | undefined, price: number | null | undefined, currency = 'EUR'): string {
    const t = this.i18n.d().profile;
    const formatted = this.i18n.formatPrice(price, currency);
    return [
      minutes ? this.i18n.format(t.minutes, { count: minutes }) : null,
      formatted ? this.i18n.format(t.priceFrom, { price: formatted }) : null,
    ]
      .filter(Boolean)
      .join(' · ');
  }
}
