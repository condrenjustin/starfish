import type { Language } from './types';

import en from '@/locales/en.json';
import es from '@/locales/es.json';
import yi from '@/locales/yi.json';

const messages: Record<Language, Record<string, string>> = { en, es, yi };

/**
 * Look up a translation key, falling back to English if missing.
 * Supports {param} interpolation.
 */
export function t(
  key: string,
  lang: Language,
  params?: Record<string, string | number>,
): string {
  let msg = messages[lang]?.[key] ?? messages.en[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      msg = msg.replace(`{${k}}`, String(v));
    }
  }
  return msg;
}

export const LANGUAGE_CONFIG: Record<
  Language,
  { name: string; nativeName: string; dir: 'ltr' | 'rtl' }
> = {
  en: { name: 'English', nativeName: 'English', dir: 'ltr' },
  es: { name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
  yi: { name: 'Yiddish', nativeName: 'ייִדיש', dir: 'rtl' },
};

export const LOCALE_MAP: Record<Language, string> = {
  en: 'en-US',
  es: 'es',
  yi: 'he', // Yiddish locale fallback — browsers support Hebrew well
};

export function isRTL(lang: Language): boolean {
  return LANGUAGE_CONFIG[lang].dir === 'rtl';
}

/** Returns the correct arrow character for the language direction. */
export function dirArrow(direction: 'forward' | 'back', lang: Language): string {
  const rtl = isRTL(lang);
  if (direction === 'forward') return rtl ? '←' : '→';
  return rtl ? '→' : '←';
}

/** Flips an x-axis value for RTL languages. */
export function rtlX(value: number, lang: Language): number {
  return isRTL(lang) ? -value : value;
}
