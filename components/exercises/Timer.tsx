'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import ProgressRing from '@/components/ui/ProgressRing';
import Button from '@/components/ui/Button';

interface TimerProps {
  holdSeconds: number;
  restSeconds: number;
  reps: number;
  sets: number;
  onComplete: () => void;
}

type TimerPhase = 'ready' | 'hold' | 'rest' | 'set-rest' | 'complete';

export default function Timer({
  holdSeconds,
  restSeconds,
  reps,
  sets,
  onComplete,
}: TimerProps) {
  const ageMode = useAppStore((s) => s.ageMode);
  const { t } = useTranslation();
  const isKids = ageMode === 'kids';

  const [phase, setPhase] = useState<TimerPhase>('ready');
  const [timeLeft, setTimeLeft] = useState(holdSeconds);
  const [currentRep, setCurrentRep] = useState(1);
  const [currentSet, setCurrentSet] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const totalDuration = phase === 'hold' ? holdSeconds : phase === 'rest' || phase === 'set-rest' ? restSeconds : 0;
  const progress = totalDuration > 0 ? 1 - timeLeft / totalDuration : 0;

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const advancePhase = useCallback(() => {
    clearTimer();

    if (phase === 'hold') {
      // After hold, check if we need rest
      if (currentRep < reps) {
        setPhase('rest');
        setTimeLeft(restSeconds);
        setIsRunning(true);
      } else if (currentSet < sets) {
        // Set complete — longer rest
        setPhase('set-rest');
        setTimeLeft(restSeconds * 2);
        setIsRunning(true);
      } else {
        // All done
        setPhase('complete');
        setIsRunning(false);
        onComplete();
      }
    } else if (phase === 'rest') {
      // After rest, next rep
      setCurrentRep((r) => r + 1);
      setPhase('hold');
      setTimeLeft(holdSeconds);
      setIsRunning(true);
    } else if (phase === 'set-rest') {
      // After set rest, next set
      setCurrentSet((s) => s + 1);
      setCurrentRep(1);
      setPhase('hold');
      setTimeLeft(holdSeconds);
      setIsRunning(true);
    }
  }, [phase, currentRep, currentSet, reps, sets, holdSeconds, restSeconds, clearTimer, onComplete]);

  // Timer tick
  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          advancePhase();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return clearTimer;
  }, [isRunning, advancePhase, clearTimer]);

  // Cleanup on unmount
  useEffect(() => clearTimer, [clearTimer]);

  const handleStart = () => {
    setPhase('hold');
    setTimeLeft(holdSeconds);
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
    clearTimer();
  };

  const handleResume = () => {
    setIsRunning(true);
  };

  const handleReset = () => {
    clearTimer();
    setPhase('ready');
    setTimeLeft(holdSeconds);
    setCurrentRep(1);
    setCurrentSet(1);
    setIsRunning(false);
  };

  const phaseLabel = {
    ready: t(`timer.phase_ready_${ageMode}`),
    hold: t(`timer.phase_hold_${ageMode}`),
    rest: t(`timer.phase_rest_${ageMode}`),
    'set-rest': t(`timer.phase_set_rest_${ageMode}`),
    complete: t(`timer.phase_complete_${ageMode}`),
  };

  const phaseColor = {
    ready: 'var(--color-primary)',
    hold: 'var(--color-primary)',
    rest: 'var(--color-success)',
    'set-rest': 'var(--color-secondary)',
    complete: 'var(--color-success)',
  };

  const ringSize = isKids ? 220 : 180;
  const strokeWidth = isKids ? 12 : 8;

  return (
    <div className="flex flex-col items-center" role="timer" aria-label={`${phaseLabel[phase]}: ${timeLeft} seconds`}>
      {/* Phase label */}
      <AnimatePresence mode="wait">
        <motion.p
          key={phase}
          className={`font-bold mb-4 ${isKids ? 'text-2xl' : 'text-lg'}`}
          style={{ fontFamily: 'var(--font-heading)', color: phaseColor[phase] }}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          aria-live="polite"
        >
          {phaseLabel[phase]}
        </motion.p>
      </AnimatePresence>

      {/* Timer ring */}
      <div className="relative mb-6">
        <ProgressRing
          progress={phase === 'ready' || phase === 'complete' ? 0 : progress}
          size={ringSize}
          strokeWidth={strokeWidth}
          color={phaseColor[phase]}
        >
          <div className="text-center">
            <motion.span
              className={`block font-bold text-[var(--color-text)] ${isKids ? 'text-5xl' : 'text-4xl'}`}
              key={timeLeft}
              initial={{ scale: 1.15, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.15 }}
            >
              {phase === 'ready' || phase === 'complete' ? '—' : timeLeft}
            </motion.span>
            {phase !== 'ready' && phase !== 'complete' && (
              <span className="text-xs text-[var(--color-text-muted)] block mt-1">
                {t('timer.seconds_label')}
              </span>
            )}
          </div>
        </ProgressRing>

        {/* Pulse effect during hold */}
        {phase === 'hold' && isRunning && (
          <motion.div
            className="absolute inset-0 rounded-full border-2"
            style={{ borderColor: phaseColor[phase] }}
            animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </div>

      {/* Rep/Set counter */}
      <div className="flex gap-6 mb-6 text-center">
        <div>
          <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider">
            {t('timer.rep_label')}
          </p>
          <p className={`font-bold text-[var(--color-text)] ${isKids ? 'text-xl' : 'text-lg'}`}>
            {currentRep} / {reps}
          </p>
        </div>
        {sets > 1 && (
          <div>
            <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider">
              {t('timer.set_label')}
            </p>
            <p className={`font-bold text-[var(--color-text)] ${isKids ? 'text-xl' : 'text-lg'}`}>
              {currentSet} / {sets}
            </p>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        {phase === 'ready' && (
          <Button size="lg" onClick={handleStart}>
            {t(`timer.start_${ageMode}`)}
          </Button>
        )}

        {(phase === 'hold' || phase === 'rest' || phase === 'set-rest') && (
          <>
            {isRunning ? (
              <Button variant="outline" size="md" onClick={handlePause}>
                {t(`timer.pause_${ageMode}`)}
              </Button>
            ) : (
              <Button size="md" onClick={handleResume}>
                {t(`timer.continue_${ageMode}`)}
              </Button>
            )}
            <Button variant="ghost" size="md" onClick={handleReset}>
              {t(`timer.reset_${ageMode}`)}
            </Button>
          </>
        )}

        {phase === 'complete' && (
          <Button size="lg" onClick={onComplete}>
            {t(`timer.done_${ageMode}`)}
          </Button>
        )}
      </div>
    </div>
  );
}
