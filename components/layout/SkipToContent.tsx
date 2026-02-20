'use client';

import { useTranslation } from '@/hooks/useTranslation';

export default function SkipToContent() {
  const { t } = useTranslation();

  return (
    <a href="#main-content" className="skip-to-content">
      {t('layout.skip_to_content')}
    </a>
  );
}
