'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import StarfishMascot from '@/components/ui/StarfishMascot';
import Button from '@/components/ui/Button';

interface BreathingVisualProps {
  inhaleSeconds: number;
  exhaleSeconds: number;
  cycles: number;
  onComplete: () => void;
}

type BreathPhase = 'ready' | 'inhale' | 'exhale' | 'complete';

export default function BreathingVisual({
  inhaleSeconds,
  exhaleSeconds,
  cycles,
  onComplete,
}: BreathingVisualProps) {
  const ageMode = useAppStore((s) => s.ageMode);
  const { t } = useTranslation();
  const isKids = ageMode === 'kids';

  const [phase, setPhase] = useState<BreathPhase>('ready');
  const [currentCycle, setCurrentCycle] = useState(0);
  const [timeInPhase, setTimeInPhase] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const phaseDuration = phase === 'inhale' ? inhaleSeconds : phase === 'exhale' ? exhaleSeconds : 0;
  const phaseProgress = phaseDuration > 0 ? timeInPhase / phaseDuration : 0;

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const advancePhase = useCallback(() => {
    if (phase === 'inhale') {
      setPhase('exhale');
      setTimeInPhase(0);
    } else if (phase === 'exhale') {
      const nextCycle = currentCycle + 1;
      if (nextCycle >= cycles) {
        setPhase('complete');
        setIsRunning(false);
        clearTimer();
        onComplete();
      } else {
        setCurrentCycle(nextCycle);
        setPhase('inhale');
        setTimeInPhase(0);
      }
    }
  }, [phase, currentCycle, cycles, clearTimer, onComplete]);

  // Tick every 100ms for smooth animations
  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setTimeInPhase((t) => {
        const next = t + 0.1;
        const duration = phase === 'inhale' ? inhaleSeconds : exhaleSeconds;
        if (next >= duration) {
          advancePhase();
          return 0;
        }
        return next;
      });
    }, 100);

    return clearTimer;
  }, [isRunning, phase, inhaleSeconds, exhaleSeconds, advancePhase, clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

  const handleStart = () => {
    setPhase('inhale');
    setCurrentCycle(0);
    setTimeInPhase(0);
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
    setCurrentCycle(0);
    setTimeInPhase(0);
    setIsRunning(false);
  };

  // Visual scale: 0.7 → 1.0 on inhale, 1.0 → 0.7 on exhale
  const visualScale =
    phase === 'inhale'
      ? 0.7 + phaseProgress * 0.3
      : phase === 'exhale'
      ? 1.0 - phaseProgress * 0.3
      : phase === 'complete'
      ? 0.85
      : 0.85;

  const phaseLabel = {
    ready: t(`breathing.phase_ready_${ageMode}`),
    inhale: t(`breathing.phase_inhale_${ageMode}`),
    exhale: t(`breathing.phase_exhale_${ageMode}`),
    complete: t(`breathing.phase_complete_${ageMode}`),
  };

  const phaseColor = {
    ready: 'var(--color-primary)',
    inhale: 'var(--color-primary)',
    exhale: 'var(--color-accent)',
    complete: 'var(--color-success)',
  };

  return (
    <div className="flex flex-col items-center" role="timer" aria-label={`Breathing guide: ${phaseLabel[phase]}`}>
      {/* Phase label */}
      <AnimatePresence mode="wait">
        <motion.p
          key={phase}
          className={`font-bold mb-6 ${isKids ? 'text-2xl' : 'text-xl'}`}
          style={{ fontFamily: 'var(--font-heading)', color: phaseColor[phase] }}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          aria-live="polite"
        >
          {phaseLabel[phase]}
        </motion.p>
      </AnimatePresence>

      {/* Breathing visual */}
      <div className="relative mb-6" style={{ width: 240, height: 240 }}>
        {isKids ? (
          /* Kids: Starfish that expands/contracts */
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            animate={{ scale: visualScale }}
            transition={{ duration: 0.1, ease: 'linear' }}
          >
            <StarfishMascot
              size={200}
              expression={phase === 'complete' ? 'excited' : phase === 'inhale' ? 'happy' : 'encouraging'}
              animate={false}
            />
          </motion.div>
        ) : (
          /* Teens: Clean expanding/contracting circle */
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Outer glow */}
            <motion.div
              className="absolute rounded-full"
              style={{
                background: `radial-gradient(circle, ${phaseColor[phase]}15 0%, transparent 70%)`,
              }}
              animate={{
                width: 240 * visualScale,
                height: 240 * visualScale,
              }}
              transition={{ duration: 0.1, ease: 'linear' }}
            />

            {/* Main circle */}
            <motion.div
              className="rounded-full border-2"
              style={{
                borderColor: phaseColor[phase],
                background: `${phaseColor[phase]}10`,
              }}
              animate={{
                width: 180 * visualScale,
                height: 180 * visualScale,
              }}
              transition={{ duration: 0.1, ease: 'linear' }}
            />

            {/* Inner circle */}
            <motion.div
              className="absolute rounded-full"
              style={{
                background: `${phaseColor[phase]}20`,
              }}
              animate={{
                width: 100 * visualScale,
                height: 100 * visualScale,
              }}
              transition={{ duration: 0.1, ease: 'linear' }}
            />
          </div>
        )}
      </div>

      {/* Time display */}
      {(phase === 'inhale' || phase === 'exhale') && (
        <p className={`text-[var(--color-text-muted)] mb-2 ${isKids ? 'text-lg' : 'text-base'}`}>
          {Math.ceil(phaseDuration - timeInPhase)}s
        </p>
      )}

      {/* Cycle counter */}
      <div className="flex gap-2 mb-6">
        {Array.from({ length: cycles }, (_, i) => (
          <motion.div
            key={i}
            className={`rounded-full transition-colors ${isKids ? 'w-4 h-4' : 'w-3 h-3'} ${
              i < currentCycle
                ? 'bg-[var(--color-primary)]'
                : i === currentCycle && phase !== 'ready' && phase !== 'complete'
                ? 'bg-[var(--color-primary)]/50'
                : 'bg-[var(--color-border)]'
            }`}
            animate={
              i === currentCycle && (phase === 'inhale' || phase === 'exhale')
                ? { scale: [1, 1.2, 1] }
                : undefined
            }
            transition={{ duration: 1, repeat: Infinity }}
          />
        ))}
      </div>

      <p className="text-xs text-[var(--color-text-muted)] mb-4">
        {isKids
          ? t('breathing.cycle_kids', { current: Math.min(currentCycle + 1, cycles), total: cycles })
          : t('breathing.cycle_teens', { current: Math.min(currentCycle + 1, cycles), total: cycles })}
      </p>

      {/* Controls */}
      <div className="flex gap-3">
        {phase === 'ready' && (
          <Button size="lg" onClick={handleStart}>
            {t(`breathing.start_${ageMode}`)}
          </Button>
        )}

        {(phase === 'inhale' || phase === 'exhale') && (
          <>
            {isRunning ? (
              <Button variant="outline" size="md" onClick={handlePause}>
                {t(`breathing.pause_${ageMode}`)}
              </Button>
            ) : (
              <Button size="md" onClick={handleResume}>
                {t(`breathing.continue_${ageMode}`)}
              </Button>
            )}
            <Button variant="ghost" size="md" onClick={handleReset}>
              {t(`breathing.reset_${ageMode}`)}
            </Button>
          </>
        )}

        {phase === 'complete' && (
          <Button size="lg" onClick={onComplete}>
            {t(`breathing.done_${ageMode}`)}
          </Button>
        )}
      </div>
    </div>
  );
}
