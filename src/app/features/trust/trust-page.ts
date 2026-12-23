import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { whatsappLink } from '../../core/config/site.config';
import { LocalizePathPipe } from '../../core/i18n/i18n.pipes';
import { I18n } from '../../core/i18n/i18n.service';
import { SeoService } from '../../core/seo/seo.service';
import { AppFinalCta } from '../../shared/components/app-promo/app-final-cta';
import { Breadcrumbs } from '../../shared/components/breadcrumbs/breadcrumbs';
import { Icon } from '../../shared/components/icon/icon';

/** Ancres des trois cartes, utilisées par d'autres pages (profil, piliers de confiance). */
const CARD_IDS = ['verifica', 'pagamenti', 'assistenza'];

/**
 * Page Sicurezza (mockup), courte : trois cartes, « I tuoi dati restano tuoi. », encadré jaune WhatsApp
 * avec le lien vers les règles, puis la section finale. Le détail juridique reste dans les pages légales.
 */
@Component({
  selector: 'app-trust-page',
  imports: [RouterLink, LocalizePathPipe, AppFinalCta, Breadcrumbs, Icon],
  templateUrl: './trust-page.html',
  styleUrl: './trust-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrustPage {
  protected readonly i18n = inject(I18n);
  protected readonly cardIds = CARD_IDS;
  protected readonly crumbs = [
    { label: this.i18n.d().common.home, path: '/' },
    { label: this.i18n.d().nav.safety, path: '/fiducia' },
  ];

  protected whatsappHref(): string {
    return whatsappLink(this.i18n.d().common.whatsappMessage);
  }

  constructor() {
    const t = this.i18n.d().trust;
    inject(SeoService).set({
      title: this.i18n.d().seo.trustTitle,
      rawTitle: true,
      description: t.seoDescription,
      path: '/fiducia',
      breadcrumbs: this.crumbs,
    });
  }
}
