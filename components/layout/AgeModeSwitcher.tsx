'use client';

import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import { AgeMode } from '@/lib/types';

export default function AgeModeSwitcher() {
  const ageMode = useAppStore((s) => s.ageMode);
  const setAgeMode = useAppStore((s) => s.setAgeMode);
  const { t } = useTranslation();

  if (!ageMode) return null;

  const toggleMode = () => {
    const newMode: AgeMode = ageMode === 'kids' ? 'teens' : 'kids';
    setAgeMode(newMode);
  };

  return (
    <button
      onClick={toggleMode}
      className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-[var(--radius-full)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] transition-colors"
      aria-label={ageMode === 'kids' ? t('nav_switcher.switch_to_teen') : t('nav_switcher.switch_to_kids')}
    >
      <span className="text-base" aria-hidden="true">
        {ageMode === 'kids' ? '🌊' : '✨'}
      </span>
      <span>
        {ageMode === 'kids' ? t('nav_switcher.switch_to_teen') : t('nav_switcher.switch_to_kids')}
      </span>
    </button>
  );
}
