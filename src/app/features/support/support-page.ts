import { ChangeDetectionStrategy, Component, DOCUMENT, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../core/analytics/analytics.service';
import { SITE, whatsappLink } from '../../core/config/site.config';
import { FormatPipe, LocalizePathPipe } from '../../core/i18n/i18n.pipes';
import { I18n, format } from '../../core/i18n/i18n.service';
import { faqLd } from '../../core/seo/json-ld';
import { SeoService } from '../../core/seo/seo.service';
import { AppFinalCta } from '../../shared/components/app-promo/app-final-cta';
import { Breadcrumbs } from '../../shared/components/breadcrumbs/breadcrumbs';
import { FaqList } from '../../shared/components/faq-list/faq-list';
import { Icon } from '../../shared/components/icon/icon';

/**
 * Assistenza (mockup) : encadré jaune WhatsApp, email déjà rédigée (choix de l'argument → modèle modifiable,
 * « Apri nella tua email » en mailto: ou « Copia il testo »), questions des clients, section finale.
 * Aucun formulaire : rien n'est envoyé par le site, le message part de l'app de messagerie du visiteur.
 */
@Component({
  selector: 'app-support-page',
  imports: [RouterLink, LocalizePathPipe, FormatPipe, AppFinalCta, Breadcrumbs, FaqList, Icon],
  templateUrl: './support-page.html',
  styleUrl: './support-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupportPage {
  private readonly analytics = inject(AnalyticsService);
  private readonly doc = inject(DOCUMENT);

  protected readonly i18n = inject(I18n);
  protected readonly site = SITE;
  protected readonly crumbs = [
    { label: this.i18n.d().common.home, path: '/' },
    { label: this.i18n.d().support.title, path: '/assistenza' },
  ];

  protected readonly topic = signal(this.i18n.d().support.topics[0]);
  protected readonly message = signal(this.template(this.topic()));
  /** Message d'état après « Copia il testo » (annoncé par role="status"). */
  protected readonly copyStatus = signal('');

  protected readonly whatsappHref = computed(() => whatsappLink(this.i18n.d().common.whatsappMessage));
  protected readonly mailtoHref = computed(() => {
    const t = this.i18n.d().support;
    const subject = format(t.subject, { topic: this.topic() });
    return `mailto:${SITE.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(this.message())}`;
  });

  constructor() {
    const t = this.i18n.d().support;
    inject(SeoService).set({
      title: this.i18n.d().seo.supportTitle,
      rawTitle: true,
      description: t.seoDescription,
      path: '/assistenza',
      breadcrumbs: this.crumbs,
      // Toutes les questions visibles sur la page, y compris celle sur l'annulation.
      jsonLd: [faqLd(t.faqs)],
    });
  }

  /** Choix d'un argument : le modèle est réécrit (les modifications précédentes sont remplacées). */
  protected selectTopic(topic: string): void {
    this.topic.set(topic);
    this.message.set(this.template(topic));
    this.copyStatus.set('');
  }

  protected onMessageInput(event: Event): void {
    this.message.set((event.target as HTMLTextAreaElement).value);
  }

  protected trackWhatsapp(): void {
    this.analytics.track('support_click', { channel: 'whatsapp', placement: 'support_page' });
  }

  protected trackEmail(): void {
    this.analytics.track('support_click', { channel: 'email', placement: 'support_page' });
  }

  protected async copy(textarea: HTMLTextAreaElement): Promise<void> {
    const t = this.i18n.d().support;
    try {
      await this.doc.defaultView!.navigator.clipboard.writeText(this.message());
      this.copyStatus.set(format(t.copied, { email: SITE.contact.email }));
      this.analytics.track('support_click', { channel: 'email_copy', placement: 'support_page' });
    } catch {
      // Presse-papiers refusé (navigateur ancien, contexte non sécurisé) : on sélectionne le texte.
      textarea.focus();
      textarea.select();
      this.copyStatus.set(t.copyFailed);
    }
  }

  private template(topic: string): string {
    return format(this.i18n.d().support.template.join('\n'), { topic: topic.toLowerCase() });
  }
}
