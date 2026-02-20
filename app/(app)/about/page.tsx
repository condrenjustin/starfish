'use client';

import { motion } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import Container from '@/components/ui/Container';
import StarfishMascot from '@/components/ui/StarfishMascot';

export default function AboutPage() {
  const ageMode = useAppStore((s) => s.ageMode);
  const { t } = useTranslation();
  const isKids = ageMode === 'kids';

  const clinicalSources = [
    {
      name: t('about.source_aap'),
      description: t('about.source_aap_desc'),
      url: 'https://www.aap.org',
    },
    {
      name: t('about.source_niddk'),
      description: t('about.source_niddk_desc'),
      url: 'https://www.niddk.nih.gov',
    },
    {
      name: t('about.source_iccs'),
      description: t('about.source_iccs_desc'),
      url: 'https://i-c-c-s.org',
    },
    {
      name: t('about.source_jpu'),
      description: t('about.source_jpu_desc'),
    },
    {
      name: t('about.source_cochrane'),
      description: t('about.source_cochrane_desc'),
    },
  ];

  const doctorSigns = [
    t('about.doctor_sign_1'),
    t('about.doctor_sign_2'),
    t('about.doctor_sign_3'),
    t('about.doctor_sign_4'),
    t('about.doctor_sign_5'),
    t('about.doctor_sign_6'),
    t('about.doctor_sign_7'),
    t('about.doctor_sign_8'),
  ];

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
          {t(`about.title_${ageMode}`)}
        </h1>
        <p className="text-[var(--color-text-secondary)] mb-8 text-sm">
          {t(`about.subtitle_${ageMode}`)}
        </p>
      </motion.div>

      {/* About section */}
      <motion.section
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        aria-labelledby="about-heading"
      >
        <div className="p-6 rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]">
          {isKids && (
            <div className="flex justify-center mb-4">
              <StarfishMascot size={80} expression="happy" />
            </div>
          )}
          <h2
            id="about-heading"
            className={`font-bold text-[var(--color-text)] mb-3 ${isKids ? 'text-xl text-center' : 'text-lg'}`}
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {t('about.what_is_heading')}
          </h2>
          <div className="space-y-3">
            <p className={`text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
              {t(`about.what_is_${ageMode}`)}
            </p>
            <p className={`text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
              {t(`about.what_is_${ageMode}_2`)}
            </p>
          </div>
        </div>
      </motion.section>

      {/* Important medical disclaimer */}
      <motion.section
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        aria-labelledby="disclaimer-heading"
      >
        <div className="p-6 rounded-[var(--radius-lg)] bg-[var(--color-warning)]/5 border border-[var(--color-warning)]/20">
          <h2
            id="disclaimer-heading"
            className={`font-bold text-[var(--color-text)] mb-3 ${isKids ? 'text-xl' : 'text-lg'}`}
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {t(`about.disclaimer_title_${ageMode}`)}
          </h2>
          <div className="space-y-3">
            <p className={`text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
              {t('about.disclaimer_text_1')}
            </p>
            <p className={`text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
              {t('about.disclaimer_text_2')}
            </p>
          </div>
        </div>
      </motion.section>

      {/* When to see a doctor */}
      <motion.section
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        aria-labelledby="doctor-heading"
      >
        <h2
          id="doctor-heading"
          className={`font-bold text-[var(--color-text)] mb-4 ${isKids ? 'text-xl' : 'text-lg'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {t(`about.doctor_heading_${ageMode}`)}
        </h2>
        <div className="p-6 rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]">
          <p className={`text-[var(--color-text-secondary)] mb-4 ${isKids ? 'text-base' : 'text-sm'}`}>
            {t(`about.doctor_intro_${ageMode}`)}
          </p>
          <ul className="space-y-2" role="list">
            {doctorSigns.map((sign, i) => (
              <li
                key={i}
                className={`flex gap-2 text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}
              >
                <span className="flex-shrink-0 text-[var(--color-warning)]" aria-hidden="true">•</span>
                <span>{sign}</span>
              </li>
            ))}
          </ul>
          <p className={`mt-4 text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
            {t(`about.doctor_note_${ageMode}`)}
          </p>
        </div>
      </motion.section>

      {/* Clinical sources */}
      <motion.section
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        aria-labelledby="sources-heading"
      >
        <h2
          id="sources-heading"
          className={`font-bold text-[var(--color-text)] mb-4 ${isKids ? 'text-xl' : 'text-lg'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {t(`about.sources_heading_${ageMode}`)}
        </h2>
        <div className="space-y-3">
          {clinicalSources.map((source, i) => (
            <div
              key={i}
              className="p-4 rounded-[var(--radius-md)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]"
            >
              <h3 className={`font-semibold text-[var(--color-text)] ${isKids ? 'text-base' : 'text-sm'}`}>
                {source.name}
              </h3>
              <p className="text-xs text-[var(--color-text-muted)] mt-1">
                {source.description}
              </p>
              {source.url && (
                <p className="text-xs text-[var(--color-primary)] mt-1">
                  {source.url}
                </p>
              )}
            </div>
          ))}
        </div>
      </motion.section>

      {/* Privacy */}
      <motion.section
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        aria-labelledby="privacy-heading"
      >
        <h2
          id="privacy-heading"
          className={`font-bold text-[var(--color-text)] mb-4 ${isKids ? 'text-xl' : 'text-lg'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {t(`about.privacy_heading_${ageMode}`)}
        </h2>
        <div className="p-6 rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]">
          <ul className={`space-y-2 text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
            <li className="flex gap-2">
              <span className="flex-shrink-0 text-[var(--color-success)]" aria-hidden="true">✓</span>
              <span>{t(`about.privacy_1_${ageMode}`)}</span>
            </li>
            <li className="flex gap-2">
              <span className="flex-shrink-0 text-[var(--color-success)]" aria-hidden="true">✓</span>
              <span>{t(`about.privacy_2_${ageMode}`)}</span>
            </li>
            <li className="flex gap-2">
              <span className="flex-shrink-0 text-[var(--color-success)]" aria-hidden="true">✓</span>
              <span>{t(`about.privacy_3_${ageMode}`)}</span>
            </li>
            <li className="flex gap-2">
              <span className="flex-shrink-0 text-[var(--color-success)]" aria-hidden="true">✓</span>
              <span>{t(`about.privacy_4_${ageMode}`)}</span>
            </li>
          </ul>
        </div>
      </motion.section>
    </Container>
  );
}
