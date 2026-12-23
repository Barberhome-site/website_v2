import { SITE } from '../app/core/config/site.config';
import { proEntryRedirect } from './pro-entry';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36';
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

describe('proEntryRedirect', () => {
  it('envoie les téléphones vers le store de GLAMRO Pro', () => {
    expect(proEntryRedirect('/pro', IPHONE)).toBe(SITE.apps.pro.appStoreUrl);
    expect(proEntryRedirect('/professionisti', ANDROID)).toBe(SITE.apps.pro.playStoreUrl);
    expect(proEntryRedirect('/en/pro', IPHONE)).toBe(SITE.apps.pro.appStoreUrl);
  });

  it('envoie les ordinateurs (et les robots) vers la page Per professionisti', () => {
    expect(proEntryRedirect('/pro', DESKTOP)).toBe('/per-professionisti');
    expect(proEntryRedirect('/pro/', undefined)).toBe('/per-professionisti');
    expect(proEntryRedirect('/professionisti', DESKTOP)).toBe('/per-professionisti');
    expect(proEntryRedirect('/en/professionals', DESKTOP)).toBe('/en/for-professionals');
  });

  it('laisse passer les autres adresses, profils compris', () => {
    for (const path of ['/', '/per-professionisti', '/professionisti/giulia-m', '/en/professionals/giulia-m', '/prova']) {
      expect(proEntryRedirect(path, IPHONE)).toBeNull();
    }
  });
});
