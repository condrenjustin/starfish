'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import { generateDailySession, getDayNumber } from '@/lib/session';
import { Exercise, AgeMode } from '@/lib/types';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import StarfishMascot from '@/components/ui/StarfishMascot';

interface DailySessionProps {
  onStartSession?: () => void;
}

export default function DailySession({ onStartSession }: DailySessionProps) {
  const router = useRouter();
  const ageMode = useAppStore((s) => s.ageMode) as AgeMode;
  const selectedConditions = useAppStore((s) => s.selectedConditions);
  const currentPhase = useAppStore((s) => s.currentPhase);
  const programStartDate = useAppStore((s) => s.programStartDate);
  const completedSessions = useAppStore((s) => s.completedSessions);
  const { t, language } = useTranslation();
  const isKids = ageMode === 'kids';

  const dayNumber = getDayNumber(programStartDate);
  const todayStr = new Date().toISOString().split('T')[0];
  const isCompletedToday = completedSessions.includes(todayStr);

  const session = useMemo(() => {
    if (selectedConditions.length === 0) return null;
    return generateDailySession(dayNumber, selectedConditions, currentPhase, language);
  }, [dayNumber, selectedConditions, currentPhase, language]);

  if (!session) return null;

  const allExercises = [
    ...session.warmup.map((ex) => ({ ...ex, section: 'warmup' as const })),
    ...session.core.map((ex) => ({ ...ex, section: 'core' as const })),
    ...session.cooldown.map((ex) => ({ ...ex, section: 'cooldown' as const })),
  ];

  return (
    <div>
      {/* Session header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2
            className={`font-bold text-[var(--color-text)] ${isKids ? 'text-xl' : 'text-lg'}`}
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {t(`daily_session.title_${ageMode}`)}
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            {t('daily_session.day_info', { day: dayNumber, minutes: session.estimatedMinutes, count: allExercises.length })}
          </p>
        </div>

        {isCompletedToday && (
          <span className="px-3 py-1 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)] text-sm font-medium">
            {t('daily_session.completed_badge')}
          </span>
        )}
      </div>

      {/* Exercise sections */}
      <div className="space-y-6">
        {/* Warmup */}
        <ExerciseSection
          title={t(`daily_session.warmup_${ageMode}`)}
          exercises={session.warmup}
          ageMode={ageMode}
          onExerciseClick={(ex) => router.push(`/program/${ex.slug}`)}
        />

        {/* Core */}
        <ExerciseSection
          title={t(`daily_session.main_${ageMode}`)}
          exercises={session.core}
          ageMode={ageMode}
          onExerciseClick={(ex) => router.push(`/program/${ex.slug}`)}
        />

        {/* Cooldown */}
        <ExerciseSection
          title={t(`daily_session.cooldown_${ageMode}`)}
          exercises={session.cooldown}
          ageMode={ageMode}
          onExerciseClick={(ex) => router.push(`/program/${ex.slug}`)}
        />
      </div>

      {/* Start session CTA */}
      <div className="mt-8">
        {isCompletedToday ? (
          <div className="text-center p-6 rounded-[var(--radius-lg)] bg-[var(--color-surface)]">
            {isKids && <StarfishMascot size={64} expression="happy" />}
            <p
              className={`font-semibold text-[var(--color-text)] mt-2 ${isKids ? 'text-lg' : 'text-base'}`}
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {t(`daily_session.completed_message_${ageMode}`)}
            </p>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              {t(`daily_session.come_back_${ageMode}`)}
            </p>
          </div>
        ) : (
          <Button
            size="lg"
            fullWidth
            onClick={() => {
              if (onStartSession) onStartSession();
              router.push('/session');
            }}
          >
            {t(`daily_session.start_${ageMode}`)}
          </Button>
        )}
      </div>
    </div>
  );
}

function ExerciseSection({
  title,
  exercises,
  ageMode,
  onExerciseClick,
}: {
  title: string;
  exercises: Exercise[];
  ageMode: AgeMode;
  onExerciseClick: (exercise: Exercise) => void;
}) {
  const isKids = ageMode === 'kids';

  if (exercises.length === 0) return null;

  const interactionIcons: Record<string, string> = {
    timer: '⏱️',
    'rep-counter': '🔢',
    'breathing-guide': '🌬️',
    game: '🎮',
    static: '📖',
  };

  return (
    <div>
      <h3 className={`font-semibold text-[var(--color-text-secondary)] mb-3 ${isKids ? 'text-base' : 'text-sm'} uppercase tracking-wide`}>
        {title}
      </h3>
      <div className="space-y-2">
        {exercises.map((exercise, i) => (
          <motion.div
            key={exercise.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card
              onClick={() => onExerciseClick(exercise)}
              hoverable
              padding="sm"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-[var(--radius-md)] bg-[var(--color-primary)]/10 flex items-center justify-center text-lg`}
                >
                  {interactionIcons[exercise.interaction.type] || '💪'}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-semibold text-[var(--color-text)] truncate ${isKids ? 'text-base' : 'text-sm'}`}
                  >
                    {exercise.name}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)] truncate">
                    {exercise.description}
                  </p>
                </div>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="flex-shrink-0 text-[var(--color-text-muted)]"
                >
                  <path
                    d="M6 4L10 8L6 12"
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
    </div>
  );
}
