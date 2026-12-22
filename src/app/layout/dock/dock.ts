import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AnalyticsService } from '../../core/analytics/analytics.service';
import { AppDownload } from '../../core/app-download/app-download.service';
import { whatsappLink } from '../../core/config/site.config';
import { I18n } from '../../core/i18n/i18n.service';
import { Icon } from '../../shared/components/icon/icon';

/**
 * Barre fixe en bas de l'écran, sur mobile seulement (< 768 px), comme dans le mockup :
 * « Scarica l'app » (store selon le téléphone, voir AppDownload) et WhatsApp avec un message déjà écrit.
 * Le `body` réserve sa hauteur (styles/_layout.scss) pour que le footer reste lisible.
 */
@Component({
  selector: 'app-dock',
  imports: [Icon],
  templateUrl: './dock.html',
  styleUrl: './dock.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dock {
  protected readonly i18n = inject(I18n);
  protected readonly download = inject(AppDownload);
  private readonly analytics = inject(AnalyticsService);

  protected whatsappHref(): string {
    return whatsappLink(this.i18n.d().common.whatsappMessage);
  }

  protected trackWhatsapp(): void {
    this.analytics.track('support_click', { channel: 'whatsapp', placement: 'dock' });
  }
}
