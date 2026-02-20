'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import { generateDailySession, getDayNumber } from '@/lib/session';
import { Exercise } from '@/lib/types';
import { rtlX } from '@/lib/i18n';
import Container from '@/components/ui/Container';
import ExercisePlayer from '@/components/exercises/ExercisePlayer';
import SessionComplete from '@/components/program/SessionComplete';
import Button from '@/components/ui/Button';
import StarfishMascot from '@/components/ui/StarfishMascot';

type SessionState = 'overview' | 'playing' | 'complete';

interface SessionExercise {
  exercise: Exercise;
  section: 'warmup' | 'core' | 'cooldown';
}

export default function SessionPage() {
  const router = useRouter();
  const ageMode = useAppStore((s) => s.ageMode);
  const selectedConditions = useAppStore((s) => s.selectedConditions);
  const currentPhase = useAppStore((s) => s.currentPhase);
  const programStartDate = useAppStore((s) => s.programStartDate);
  const { t, language } = useTranslation();
  const isKids = ageMode === 'kids';

  const [sessionState, setSessionState] = useState<SessionState>('overview');
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);

  const dayNumber = getDayNumber(programStartDate);

  const session = useMemo(() => {
    if (selectedConditions.length === 0) return null;
    return generateDailySession(dayNumber, selectedConditions, currentPhase, language);
  }, [dayNumber, selectedConditions, currentPhase, language]);

  // Flatten all exercises into a sequence
  const exerciseSequence: SessionExercise[] = useMemo(() => {
    if (!session) return [];
    return [
      ...session.warmup.map((ex) => ({ exercise: ex, section: 'warmup' as const })),
      ...session.core.map((ex) => ({ exercise: ex, section: 'core' as const })),
      ...session.cooldown.map((ex) => ({ exercise: ex, section: 'cooldown' as const })),
    ];
  }, [session]);

  if (!session || exerciseSequence.length === 0) {
    return (
      <Container size="sm" className="py-12 text-center">
        <p className="text-[var(--color-text-muted)]">
          {t('session.no_session')}
        </p>
        <Button className="mt-4" onClick={() => router.push('/program')}>
          {t('session.go_to_program')}
        </Button>
      </Container>
    );
  }

  const currentItem = exerciseSequence[currentExerciseIndex];
  const totalExercises = exerciseSequence.length;
  const overallProgress = (currentExerciseIndex + 1) / totalExercises;

  const handleExerciseComplete = () => {
    if (currentExerciseIndex < totalExercises - 1) {
      setCurrentExerciseIndex((i) => i + 1);
    } else {
      setSessionState('complete');
    }
  };

  const handleSkip = () => {
    handleExerciseComplete();
  };

  const sectionKey = (section: 'warmup' | 'core' | 'cooldown') =>
    t(`session.${section}_${ageMode}`);

  return (
    <>
      <AnimatePresence mode="wait">
        {/* Overview — Start session */}
        {sessionState === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Container size="sm" className="py-8">
              <div className="text-center mb-8">
                {isKids && <StarfishMascot size={100} expression="excited" />}
                <h1
                  className={`font-bold text-[var(--color-text)] mt-4 mb-2 ${isKids ? 'text-2xl' : 'text-xl'}`}
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {t(`session.overview_title_${ageMode}`)}
                </h1>
                <p className="text-[var(--color-text-secondary)]">
                  {t('session.overview_day_info', { dayNumber, minutes: session.estimatedMinutes, count: totalExercises })}
                </p>
              </div>

              {/* Exercise list preview */}
              <div className="space-y-4 mb-8">
                {(['warmup', 'core', 'cooldown'] as const).map((section) => {
                  const exercises = exerciseSequence.filter((e) => e.section === section);
                  if (exercises.length === 0) return null;

                  return (
                    <div key={section}>
                      <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-medium mb-2">
                        {sectionKey(section)}
                      </p>
                      <div className="space-y-1.5">
                        {exercises.map((item, i) => (
                          <div
                            key={`${section}-${i}`}
                            className="flex items-center gap-3 p-3 rounded-[var(--radius-md)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]"
                          >
                            <span className="w-6 h-6 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-xs font-bold flex items-center justify-center">
                              {exerciseSequence.indexOf(item) + 1}
                            </span>
                            <span className={`text-[var(--color-text)] ${isKids ? 'text-base' : 'text-sm'}`}>
                              {item.exercise.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <Button size="lg" fullWidth onClick={() => setSessionState('playing')}>
                {t(`session.start_${ageMode}`)}
              </Button>

              <Button
                variant="ghost"
                size="md"
                fullWidth
                className="mt-3"
                onClick={() => router.push('/program')}
              >
                {t(`session.back_${ageMode}`)}
              </Button>
            </Container>
          </motion.div>
        )}

        {/* Playing — Exercise player */}
        {sessionState === 'playing' && currentItem && (
          <motion.div
            key={`exercise-${currentExerciseIndex}`}
            initial={{ opacity: 0, x: rtlX(30, language) }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: rtlX(-30, language) }}
            transition={{ duration: 0.3 }}
          >
            <Container size="sm" className="py-4">
              {/* Progress bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-medium">
                    {sectionKey(currentItem.section)}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)]">
                    {currentExerciseIndex + 1} / {totalExercises}
                  </span>
                </div>
                <div
                  className="h-1.5 rounded-full bg-[var(--color-border)] overflow-hidden"
                  role="progressbar"
                  aria-valuenow={currentExerciseIndex + 1}
                  aria-valuemin={1}
                  aria-valuemax={totalExercises}
                  aria-label={t('session.progress_exercise', { current: currentExerciseIndex + 1, total: totalExercises })}
                >
                  <motion.div
                    className="h-full rounded-full bg-[var(--color-primary)]"
                    initial={{ width: 0 }}
                    animate={{ width: `${overallProgress * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              <ExercisePlayer
                exercise={currentItem.exercise}
                phase={currentPhase}
                onComplete={handleExerciseComplete}
                onSkip={handleSkip}
              />
            </Container>
          </motion.div>
        )}

        {/* Complete */}
        {sessionState === 'complete' && (
          <motion.div
            key="complete"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <SessionComplete onClose={() => router.push('/program')} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
