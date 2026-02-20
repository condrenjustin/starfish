'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import { dirArrow } from '@/lib/i18n';
import Container from '@/components/ui/Container';
import StarfishMascot from '@/components/ui/StarfishMascot';
import type { ArticleMeta } from '@/lib/articles';

interface ArticleRendererProps {
  article: ArticleMeta;
}

export default function ArticleRenderer({ article }: ArticleRendererProps) {
  const router = useRouter();
  const ageMode = useAppStore((s) => s.ageMode);
  const { t, language } = useTranslation();
  const isKids = ageMode === 'kids';
  const Content = article.component;

  return (
    <Container size="sm" className="py-6">
      <button
        onClick={() => router.push('/learn')}
        className="mb-4 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text)] transition-colors touch-target"
        aria-label={t('article_renderer.back_to_learn')}
      >
        {dirArrow('back', language)} {t('article_renderer.back_to_learn')}
      </button>

      <motion.article
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <span
              className={`flex-shrink-0 rounded-[var(--radius-md)] bg-[var(--color-primary)]/10 flex items-center justify-center ${
                isKids ? 'w-12 h-12 text-2xl' : 'w-10 h-10 text-lg'
              }`}
            >
              {article.icon}
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              {article.readTime} {t('learn.read_time_suffix')}
            </span>
          </div>
          <h1
            className={`font-bold text-[var(--color-text)] ${isKids ? 'text-2xl' : 'text-xl'}`}
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {isKids ? article.title.kids : article.title.teens}
          </h1>
        </div>

        {/* MDX content with prose styling */}
        <div className={`mdx-prose ${isKids ? 'mdx-prose-kids' : 'mdx-prose-teens'}`}>
          <Content />
        </div>
      </motion.article>

      {/* Kids mode encouragement */}
      {isKids && (
        <motion.div
          className="text-center p-6 rounded-[var(--radius-lg)] bg-[var(--color-sand)] mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <StarfishMascot size={64} expression="happy" />
          <p
            className="mt-2 text-base font-bold text-[var(--color-text)]"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {t('article_renderer.great_learning_kids')}
          </p>
        </motion.div>
      )}

      {/* Medical note */}
      <div className="p-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] mb-6">
        <p className="text-xs text-[var(--color-text-muted)]">
          {isKids
            ? t('article_renderer.medical_note_kids')
            : t('article_renderer.medical_note_teens')}
        </p>
      </div>
    </Container>
  );
}
