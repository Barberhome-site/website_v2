import { SITE } from '../app/core/config/site.config';
import { detectPlatform } from '../app/core/app-download/device-platform';

/**
 * Adresses courtes pour les professionnels, à imprimer ou à mettre dans les apps
 * (ex. « Lavora con noi » de l'app clients, EXPO_PUBLIC_PRO_SIGNUP_URL = https://glamro.it/pro) :
 * sur iPhone/iPad ou Android, elles mènent directement au store de GLAMRO Pro ;
 * sur ordinateur, à la page Per professionisti (dans la langue de l'adresse).
 */
const PRO_ENTRY: Record<string, string> = {
  '/pro': '/per-professionisti',
  '/professionisti': '/per-professionisti',
  '/en/pro': '/en/for-professionals',
  '/en/professionals': '/en/for-professionals',
};

/** Cible de la redirection (302, dépend de l'appareil), ou null si l'adresse n'est pas une entrée Pro. */
export function proEntryRedirect(pathname: string, userAgent: string | undefined): string | null {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const page = PRO_ENTRY[clean];
  if (!page) {
    return null;
  }
  // iPadOS se présente comme un Mac : sans écran tactile connu côté serveur, il reçoit la page (qui a les badges).
  const platform = detectPlatform({ navigator: { userAgent: userAgent ?? '', maxTouchPoints: 0 } } as unknown as Window);
  if (platform === 'ios') {
    return SITE.apps.pro.appStoreUrl;
  }
  if (platform === 'android') {
    return SITE.apps.pro.playStoreUrl;
  }
  return page;
}
