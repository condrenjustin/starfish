'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import Container from '@/components/ui/Container';
import Button from '@/components/ui/Button';
import StarfishMascot from '@/components/ui/StarfishMascot';
import DailySession from '@/components/program/DailySession';
import PhaseIndicator from '@/components/program/PhaseIndicator';
import PathwaySelector from '@/components/program/PathwaySelector';
import AgeModeSwitcher from '@/components/layout/AgeModeSwitcher';

export default function ProgramPage() {
  const router = useRouter();
  const ageMode = useAppStore((s) => s.ageMode);
  const selectedConditions = useAppStore((s) => s.selectedConditions);
  const currentStreak = useAppStore((s) => s.currentStreak);
  const { t } = useTranslation();
  const isKids = ageMode === 'kids';

  // If no conditions selected, show pathway selector
  if (selectedConditions.length === 0) {
    return (
      <Container size="sm" className="py-8">
        <PathwaySelector onComplete={() => {}} />
      </Container>
    );
  }

  return (
    <Container size="md" className="py-6">
      {/* Greeting header */}
      <motion.div
        className="flex items-center gap-4 mb-6"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {isKids && <StarfishMascot size={56} expression="happy" />}
        <div className="flex-1">
          <h1
            className={`font-bold text-[var(--color-text)] ${isKids ? 'text-2xl' : 'text-xl'}`}
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {t(`program.greeting_${ageMode}`)}
          </h1>
          {currentStreak > 0 && (
            <p className="text-[var(--color-text-secondary)] text-sm mt-0.5">
              {t(`program.streak_${ageMode}`, { count: currentStreak })}
            </p>
          )}
        </div>
        <div className="hidden md:block">
          <AgeModeSwitcher />
        </div>
      </motion.div>

      {/* Two-column layout on iPad */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main column — Daily session */}
        <div className="md:col-span-2">
          <DailySession />
        </div>

        {/* Sidebar — Phase + Quick links */}
        <div className="space-y-4">
          <PhaseIndicator />

          {/* Quick links */}
          <div className="space-y-2">
            <Button
              variant="outline"
              size="md"
              fullWidth
              onClick={() => router.push('/exercises')}
            >
              {t(`program.all_exercises_${ageMode}`)}
            </Button>

            <Button
              variant="ghost"
              size="md"
              fullWidth
              onClick={() => router.push('/progress')}
            >
              {t(`program.progress_${ageMode}`)}
            </Button>
          </div>

          {/* Kids encouragement card */}
          {isKids && (
            <motion.div
              className="p-5 rounded-[var(--radius-lg)] bg-[var(--color-sand)] text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <StarfishMascot size={64} expression="encouraging" />
              <p
                className="mt-2 text-base font-bold text-[var(--color-text)]"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {t('program.encouragement_heading')}
              </p>
              <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                {t('program.encouragement_text')}
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </Container>
  );
}
