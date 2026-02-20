'use client';

import { useEffect, ReactNode } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { LANGUAGE_CONFIG } from '@/lib/i18n';

interface ThemeProviderProps {
  children: ReactNode;
}

export default function ThemeProvider({ children }: ThemeProviderProps) {
  const ageMode = useAppStore((s) => s.ageMode);
  const language = useAppStore((s) => s.language);

  useEffect(() => {
    if (ageMode) {
      document.documentElement.setAttribute('data-theme', ageMode);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [ageMode]);

  useEffect(() => {
    const config = LANGUAGE_CONFIG[language];
    document.documentElement.lang = language;
    document.documentElement.dir = config.dir;
  }, [language]);

  return <>{children}</>;
}
