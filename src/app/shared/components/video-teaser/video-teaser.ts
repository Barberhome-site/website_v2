import { ChangeDetectionStrategy, Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { Media } from '../media/media';

/**
 * Vidéo chargée seulement au clic (brief) : tant qu'on n'a pas cliqué, on n'affiche qu'une image et le bouton
 * lecture, et aucun octet de la vidéo n'est téléchargé. Au clic, la balise <video> est créée et démarre.
 */
@Component({
  selector: 'app-video-teaser',
  imports: [Media],
  templateUrl: './video-teaser.html',
  styleUrl: './video-teaser.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoTeaser {
  /** Fichier vidéo (mp4), servi par le site. */
  readonly src = input.required<string>();
  /** Sous-titres WebVTT, facultatifs mais recommandés (WCAG 1.2.2). */
  readonly captions = input<string | null>(null);
  readonly captionsLang = input('it');
  readonly poster = input.required<string>();
  readonly posterPosition = input<string | null>(null);
  /** Nom accessible du bouton lecture et de la vidéo. */
  readonly label = input.required<string>();
  /** Texte affiché sous le bouton lecture. */
  readonly title = input('');

  protected readonly playing = signal(false);
  private readonly video = viewChild<ElementRef<HTMLVideoElement>>('video');

  protected play(): void {
    this.playing.set(true);
    // La balise vient d'être créée : on lui donne le focus pour que le clavier puisse la piloter.
    queueMicrotask(() => {
      const el = this.video()?.nativeElement;
      el?.focus();
      el?.play().catch(() => undefined);
    });
  }
}
