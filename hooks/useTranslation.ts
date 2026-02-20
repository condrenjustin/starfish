'use client';

import { useCallback } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { t as translate, isRTL as checkRTL, LANGUAGE_CONFIG, LOCALE_MAP } from '@/lib/i18n';

export function useTranslation() {
  const language = useAppStore((s) => s.language);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) =>
      translate(key, language, params),
    [language],
  );

  return {
    t,
    language,
    isRTL: checkRTL(language),
    dir: LANGUAGE_CONFIG[language].dir,
    locale: LOCALE_MAP[language],
  };
}
