'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import { dirArrow, rtlX } from '@/lib/i18n';
import { Exercise, Phase, AgeMode } from '@/lib/types';
import { getExerciseConfig } from '@/lib/progression';
import Timer from './Timer';
import RepCounter from './RepCounter';
import BreathingVisual from './BreathingVisual';
import KegelGame from './KegelGame/KegelGame';
import Button from '@/components/ui/Button';
import StarfishMascot from '@/components/ui/StarfishMascot';

interface ExercisePlayerProps {
  exercise: Exercise;
  phase: Phase;
  onComplete: () => void;
  onSkip?: () => void;
}

type PlayerState = 'instructions' | 'active' | 'complete';

export default function ExercisePlayer({
  exercise,
  phase,
  onComplete,
  onSkip,
}: ExercisePlayerProps) {
  const ageMode = useAppStore((s) => s.ageMode) as AgeMode;
  const earnBadge = useAppStore((s) => s.earnBadge);
  const { t, language } = useTranslation();
  const isKids = ageMode === 'kids';
  const [state, setState] = useState<PlayerState>('instructions');
  const [currentStep, setCurrentStep] = useState(0);

  const config = getExerciseConfig(exercise, phase);
  const instructions = isKids ? exercise.instructions.kids : exercise.instructions.teens;

  const handleInteractionComplete = () => {
    setState('complete');
  };

  const handleDone = () => {
    onComplete();
  };

  const interactionLabels: Record<string, { icon: string; label: string }> = {
    timer: { icon: '⏱️', label: t('exercise_detail.timed_hold') },
    'rep-counter': { icon: '🔢', label: t('exercise_detail.rep_counter') },
    'breathing-guide': { icon: '🌬️', label: t('exercise_detail.breathing_guide') },
    game: { icon: '🎮', label: t('exercise_detail.interactive_game') },
    static: { icon: '📖', label: t('exercise_detail.educational_guide') },
  };

  const interactionInfo = interactionLabels[exercise.interaction.type] || interactionLabels.static;

  return (
    <div className="min-h-[60vh] flex flex-col">
      {/* Header bar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--color-primary)]/10 text-[var(--color-primary)]`}>
            {interactionInfo.icon} {interactionInfo.label}
          </span>
        </div>
        {onSkip && state !== 'complete' && (
          <button
            onClick={onSkip}
            className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors"
          >
            {t('exercise_player.skip')} {dirArrow('forward', language)}
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {/* Instructions view */}
        {state === 'instructions' && (
          <motion.div
            key="instructions"
            initial={{ opacity: 0, x: rtlX(20, language) }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: rtlX(-20, language) }}
            transition={{ duration: 0.3 }}
            className="flex-1"
          >
            <h2
              className={`font-bold text-[var(--color-text)] mb-2 ${isKids ? 'text-2xl' : 'text-xl'}`}
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {exercise.name}
            </h2>

            <p className={`text-[var(--color-text-secondary)] mb-6 ${isKids ? 'text-base' : 'text-sm'}`}>
              {instructions.overview}
            </p>

            {/* Step-by-step — reveal one at a time for kids */}
            {isKids ? (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {t('exercise_player.instructions_step', { current: currentStep + 1, total: instructions.steps.length })}
                  </p>
                  {/* Step dots */}
                  <div className="flex gap-1">
                    {instructions.steps.map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full ${
                          i <= currentStep ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 rounded-[var(--radius-lg)] bg-[var(--color-surface)] border border-[var(--color-border)]"
                >
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--color-primary)] text-white text-sm font-bold flex items-center justify-center">
                      {currentStep + 1}
                    </span>
                    <p className="text-[var(--color-text)] text-lg leading-relaxed pt-0.5">
                      {instructions.steps[currentStep]}
                    </p>
                  </div>
                </motion.div>

                <div className="flex gap-3 mt-4">
                  {currentStep > 0 && (
                    <Button
                      variant="ghost"
                      size="md"
                      onClick={() => setCurrentStep((s) => s - 1)}
                    >
                      {dirArrow('back', language)} {t('exercise_player.back')}
                    </Button>
                  )}
                  {currentStep < instructions.steps.length - 1 ? (
                    <Button
                      size="md"
                      className="flex-1"
                      onClick={() => setCurrentStep((s) => s + 1)}
                    >
                      {t('exercise_player.next_step')} {dirArrow('forward', language)}
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      className="flex-1"
                      onClick={() => setState('active')}
                    >
                      {exercise.interaction.type === 'static'
                        ? t('exercise_player.done_kids')
                        : t('exercise_player.start_exercise_kids')}
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              /* Teens: all steps visible */
              <div className="mb-6">
                <ol className="space-y-3">
                  {instructions.steps.map((step, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--color-primary)] text-white text-xs font-bold flex items-center justify-center mt-0.5">
                        {i + 1}
                      </span>
                      <p className="text-sm text-[var(--color-text)] leading-relaxed">
                        {step}
                      </p>
                    </li>
                  ))}
                </ol>

                <Button
                  size="lg"
                  fullWidth
                  className="mt-6"
                  onClick={() => {
                    if (exercise.interaction.type === 'static') {
                      setState('complete');
                      handleDone();
                    } else {
                      setState('active');
                    }
                  }}
                >
                  {exercise.interaction.type === 'static'
                    ? t('exercise_player.done_teens')
                    : t('exercise_player.start_exercise_teens')}
                </Button>
              </div>
            )}

            {/* Tips */}
            {instructions.tips.length > 0 && (
              <div className="p-4 rounded-[var(--radius-md)] bg-[var(--color-primary)]/5 border border-[var(--color-primary)]/10">
                <h3 className="text-sm font-semibold text-[var(--color-text)] mb-2">
                  {t(`exercise_player.tips_heading_${ageMode}`)}
                </h3>
                <ul className="space-y-1">
                  {instructions.tips.map((tip, i) => (
                    <li key={i} className="text-xs text-[var(--color-text-secondary)] flex gap-1.5">
                      <span className="text-[var(--color-primary)]">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}

        {/* Active exercise view */}
        {state === 'active' && (
          <motion.div
            key="active"
            initial={{ opacity: 0, x: rtlX(20, language) }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: rtlX(-20, language) }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col items-center justify-center py-8"
          >
            <h3
              className={`text-center font-bold text-[var(--color-text)] mb-6 ${isKids ? 'text-xl' : 'text-lg'}`}
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {exercise.name}
            </h3>

            {exercise.interaction.type === 'timer' && (
              <Timer
                holdSeconds={config.holdSeconds ?? 5}
                restSeconds={config.restSeconds ?? 5}
                reps={config.reps ?? 5}
                sets={config.sets ?? 1}
                onComplete={handleInteractionComplete}
              />
            )}

            {exercise.interaction.type === 'rep-counter' && (
              <RepCounter
                reps={config.reps ?? 5}
                sets={config.sets ?? 1}
                restSeconds={config.restSeconds ?? 15}
                onComplete={handleInteractionComplete}
              />
            )}

            {exercise.interaction.type === 'breathing-guide' && (
              <BreathingVisual
                inhaleSeconds={config.inhaleSeconds ?? 4}
                exhaleSeconds={config.exhaleSeconds ?? 4}
                cycles={config.cycles ?? 6}
                onComplete={handleInteractionComplete}
              />
            )}

            {exercise.interaction.type === 'game' && (
              <KegelGame
                gameType={config.gameType ?? 'squeeze-release'}
                reps={config.reps ?? 10}
                sets={config.sets ?? 1}
                restSeconds={config.restSeconds ?? 30}
                gameConfig={(config.gameConfig as Record<string, unknown>) ?? {}}
                onComplete={(score, isPerfect) => {
                  if (isPerfect) {
                    earnBadge('kegel-champion');
                  }
                  handleInteractionComplete();
                }}
              />
            )}

            {exercise.interaction.type === 'static' && (
              <div className="text-center p-8">
                <Button size="lg" onClick={handleInteractionComplete}>
                  {t(`exercise_player.done_${ageMode}`)}
                </Button>
              </div>
            )}
          </motion.div>
        )}

        {/* Complete view */}
        {state === 'complete' && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col items-center justify-center py-8 text-center"
          >
            {isKids ? (
              <>
                <motion.div
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring' as const, stiffness: 200, damping: 10 }}
                >
                  <StarfishMascot size={100} expression="excited" />
                </motion.div>
                <h3
                  className="text-2xl font-bold text-[var(--color-secondary)] mt-4 mb-2"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {t('exercise_player.great_job_kids')}
                </h3>
                <p className="text-[var(--color-text-secondary)] mb-6">
                  {t('exercise_player.great_job_message', { exerciseName: exercise.name })}
                </p>
              </>
            ) : (
              <>
                <motion.div
                  className="w-16 h-16 rounded-full bg-[var(--color-success)]/10 flex items-center justify-center mb-4"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring' as const, stiffness: 200, damping: 12 }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </motion.div>
                <h3
                  className="text-lg font-bold text-[var(--color-text)] mb-1"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {t('exercise_player.complete_message_teens', { exerciseName: exercise.name })}
                </h3>
                <p className="text-sm text-[var(--color-text-secondary)] mb-6">
                  {t('exercise_player.nice_work_teens')}
                </p>
              </>
            )}

            <Button size="lg" onClick={handleDone}>
              {isKids ? t('exercise_player.next_exercise_kids') : t('exercise_player.continue_teens')}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
