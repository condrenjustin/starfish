'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import { ARTICLES } from '@/lib/articles';
import Container from '@/components/ui/Container';
import Card from '@/components/ui/Card';
import StarfishMascot from '@/components/ui/StarfishMascot';

export default function LearnPage() {
  const router = useRouter();
  const ageMode = useAppStore((s) => s.ageMode);
  const { t } = useTranslation();
  const isKids = ageMode === 'kids';

  return (
    <Container size="md" className="py-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1
          className={`font-bold mb-2 text-[var(--color-text)] ${isKids ? 'text-2xl' : 'text-xl'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {t(`learn.title_${ageMode}`)}
        </h1>
        <p className="text-[var(--color-text-secondary)] mb-6 text-sm">
          {t(`learn.subtitle_${ageMode}`)}
        </p>
      </motion.div>

      {/* Articles */}
      <div className="space-y-3 mb-8" role="list" aria-label="Educational articles">
        {ARTICLES.map((article, i) => (
          <motion.div
            key={article.slug}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            role="listitem"
          >
            <Card
              onClick={() => router.push(`/learn/${article.slug}`)}
              hoverable
            >
              <div className="flex items-start gap-4">
                <div
                  className={`flex-shrink-0 rounded-[var(--radius-md)] bg-[var(--color-primary)]/10 flex items-center justify-center ${
                    isKids ? 'w-14 h-14 text-2xl' : 'w-11 h-11 text-lg'
                  }`}
                  aria-hidden="true"
                >
                  {article.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h2
                    className={`font-bold text-[var(--color-text)] ${isKids ? 'text-lg' : 'text-base'}`}
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {isKids ? article.title.kids : article.title.teens}
                  </h2>
                  <p className="text-[var(--color-text-secondary)] mt-1 text-sm line-clamp-2">
                    {isKids ? article.description.kids : article.description.teens}
                  </p>
                  <span className="inline-block mt-2 text-xs text-[var(--color-text-muted)]">
                    {article.readTime} {t('learn.read_time_suffix')}
                  </span>
                </div>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="flex-shrink-0 mt-1 text-[var(--color-text-muted)] flip-rtl"
                  aria-hidden="true"
                >
                  <path
                    d="M7.5 5L12.5 10L7.5 15"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Important info card */}
      <motion.div
        className="p-5 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        role="alert"
      >
        <h3 className="font-semibold text-[var(--color-text)] mb-2">
          {t(`learn.when_to_see_doctor_${ageMode}`)}
        </h3>
        <p className={`text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
          {t(`learn.medical_note_${ageMode}`)}
        </p>
      </motion.div>

      {/* Kids mode — encouraging callout */}
      {isKids && (
        <motion.div
          className="mt-6 text-center p-6 rounded-[var(--radius-lg)] bg-[var(--color-sand)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <StarfishMascot size={64} expression="happy" />
          <p className="mt-2 text-base font-bold text-[var(--color-text)]" style={{ fontFamily: 'var(--font-heading)' }}>
            {t('learn.encouragement_kids')}
          </p>
        </motion.div>
      )}
    </Container>
  );
}
