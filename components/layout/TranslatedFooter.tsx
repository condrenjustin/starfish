'use client';

import { useTranslation } from '@/hooks/useTranslation';

export default function TranslatedFooter() {
  const { t } = useTranslation();

  return (
    <footer className="mt-auto py-4 px-6 text-center text-xs text-[var(--color-text-muted)] border-t border-[var(--color-border)]">
      <p>{t('layout.footer_disclaimer')}</p>
    </footer>
  );
}
