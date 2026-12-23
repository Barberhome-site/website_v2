import { DOCUMENT, Injectable, NgZone, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

/** Blocs qui apparaissent au défilement (mockup) : enfants directs des sections, cartes des grilles. */
const TARGETS = [
  'main section:not(.hero) > .container:not(.flow) > *',
  'main .services-grid > li',
  'main .steps > li',
  'main .story > li',
].join(', ');

/** Contenu qui arrive après le rendu (API) : on repasse une seconde fois. */
const SECOND_PASS_MS = 700;

/**
 * Apparition douce des blocs au défilement : légère montée + fondu (transform et opacity seulement,
 * styles/_motion.scss). Règles :
 *  - jamais côté serveur : sans JavaScript, tout est visible ;
 *  - rien si l'utilisateur demande moins d'animations (prefers-reduced-motion) ;
 *  - ce qui est déjà à l'écran n'est jamais masqué (pas de clignotement au chargement) ;
 *  - chaque bloc n'est animé qu'une fois.
 */
@Injectable({ providedIn: 'root' })
export class RevealService {
  private readonly doc = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly router = inject(Router);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private observer: IntersectionObserver | null = null;

  init(): void {
    const win = this.doc.defaultView;
    if (!this.browser || !win || !('IntersectionObserver' in win)) {
      return;
    }
    if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              this.observer?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px' },
      );
      this.scan();
      setTimeout(() => this.scan(), SECOND_PASS_MS);
    });
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() =>
      this.zone.runOutsideAngular(() => {
        // Après le rendu de la nouvelle page.
        requestAnimationFrame(() => this.scan());
        setTimeout(() => this.scan(), SECOND_PASS_MS);
      }),
    );
  }

  private scan(): void {
    const win = this.doc.defaultView;
    if (!this.observer || !win) {
      return;
    }
    const fold = win.innerHeight;
    this.doc.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
      if (el.dataset['reveal']) {
        return;
      }
      el.dataset['reveal'] = '1';
      // Déjà visible (ou au-dessus) : on le laisse tel quel.
      if (el.getBoundingClientRect().top < fold) {
        return;
      }
      // Petit décalage entre voisins, comme le mockup (5 paliers de 70 ms).
      const index = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--reveal-delay', `${(index % 5) * 70}ms`);
      el.classList.add('reveal');
      this.observer!.observe(el);
    });
  }
}
