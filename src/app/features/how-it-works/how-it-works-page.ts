import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  NgZone,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { AppDownload } from '../../core/app-download/app-download.service';
import { FormatPipe } from '../../core/i18n/i18n.pipes';
import { I18n } from '../../core/i18n/i18n.service';
import { SeoService } from '../../core/seo/seo.service';
import { AppFinalCta } from '../../shared/components/app-promo/app-final-cta';
import { Breadcrumbs } from '../../shared/components/breadcrumbs/breadcrumbs';

/** Captures de l'app, dans l'ordre des étapes (`how.flow`). */
const SCREENS = ['/images/app/1-cerca.webp', '/images/app/2-scegli.webp', '/images/app/3-prenota.webp', '/images/app/4-rilassati.webp'];

/**
 * Come funziona (mockup) : quatre étapes ; sur ordinateur, un téléphone reste fixe à gauche et montre la capture
 * de l'étape au centre de l'écran, une ligne jaune avance avec le défilement. Sur téléphone, chaque étape a sa
 * capture sous le texte. Sans JavaScript, tout reste lisible (toutes les étapes pleinement visibles).
 */
@Component({
  selector: 'app-how-it-works-page',
  imports: [Breadcrumbs, AppFinalCta, FormatPipe],
  templateUrl: './how-it-works-page.html',
  styleUrl: './how-it-works-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HowItWorksPage {
  protected readonly i18n = inject(I18n);
  protected readonly download = inject(AppDownload);
  protected readonly screens = SCREENS;
  protected readonly crumbs = [
    { label: this.i18n.d().common.home, path: '/' },
    { label: this.i18n.d().nav.how, path: '/come-funziona' },
  ];

  /** Étape au centre de l'écran. */
  protected readonly active = signal(0);
  /** Vrai une fois le suivi du défilement actif (les étapes inactives sont alors atténuées). */
  protected readonly live = signal(false);

  private readonly list = viewChild.required<ElementRef<HTMLOListElement>>('flow');
  private readonly fill = viewChild.required<ElementRef<HTMLElement>>('fill');

  constructor() {
    const t = this.i18n.d();
    inject(SeoService).set({
      title: t.seo.howTitle,
      rawTitle: true,
      description: t.how.seoDescription,
      path: '/come-funziona',
      breadcrumbs: this.crumbs,
    });

    const doc = inject(DOCUMENT);
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const win = doc.defaultView;
      if (!win || !('IntersectionObserver' in win)) {
        return;
      }
      const ol: HTMLOListElement = this.list().nativeElement;
      const items = Array.from(ol.querySelectorAll<HTMLElement>(':scope > li'));
      // L'étape qui traverse la bande centrale de l'écran devient l'étape active.
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              this.active.set(Number((entry.target as HTMLElement).dataset['step']));
            }
          }
        },
        { rootMargin: '-45% 0px -45% 0px' },
      );
      items.forEach((li) => io.observe(li));
      this.live.set(true);

      // Ligne de progression : scaleY (transform seulement), sans passer par Angular.
      let frame = 0;
      const update = (): void => {
        frame = 0;
        const r = ol.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, (win.innerHeight * 0.5 - r.top) / r.height));
        this.fill().nativeElement.style.transform = `scaleY(${p})`;
      };
      const onScroll = (): void => {
        if (!frame) {
          frame = win.requestAnimationFrame(update);
        }
      };
      zone.runOutsideAngular(() => {
        win.addEventListener('scroll', onScroll, { passive: true });
        win.addEventListener('resize', onScroll, { passive: true });
      });
      update();

      destroyRef.onDestroy(() => {
        io.disconnect();
        win.removeEventListener('scroll', onScroll);
        win.removeEventListener('resize', onScroll);
        if (frame) {
          win.cancelAnimationFrame(frame);
        }
      });
    });
  }
}
