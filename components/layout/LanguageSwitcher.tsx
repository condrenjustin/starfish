'use client';

import { useAppStore } from '@/stores/useAppStore';
import { LANGUAGE_CONFIG } from '@/lib/i18n';
import type { Language } from '@/lib/types';

const LANGUAGES: Language[] = ['en', 'es', 'yi'];

export default function LanguageSwitcher() {
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);

  const cycleLanguage = () => {
    const currentIdx = LANGUAGES.indexOf(language);
    const nextIdx = (currentIdx + 1) % LANGUAGES.length;
    setLanguage(LANGUAGES[nextIdx]);
  };

  const config = LANGUAGE_CONFIG[language];

  return (
    <button
      onClick={cycleLanguage}
      className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-[var(--radius-full)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] transition-colors"
      aria-label={`Language: ${config.name}. Click to change.`}
    >
      <span className="text-base" aria-hidden="true">🌐</span>
      <span>{config.nativeName}</span>
    </button>
  );
}
