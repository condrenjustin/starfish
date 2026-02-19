'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import ProgressRing from '@/components/ui/ProgressRing';
import Button from '@/components/ui/Button';

interface RepCounterProps {
  reps: number;
  sets: number;
  restSeconds: number;
  onComplete: () => void;
}

type CounterPhase = 'ready' | 'counting' | 'set-rest' | 'complete';

export default function RepCounter({
  reps,
  sets,
  restSeconds,
  onComplete,
}: RepCounterProps) {
  const ageMode = useAppStore((s) => s.ageMode);
  const isKids = ageMode === 'kids';

  const [phase, setPhase] = useState<CounterPhase>('ready');
  const [currentRep, setCurrentRep] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [restTimeLeft, setRestTimeLeft] = useState(restSeconds);

  const progress = reps > 0 ? currentRep / reps : 0;

  const handleTap = () => {
    if (phase === 'ready') {
      setPhase('counting');
      setCurrentRep(1);
      triggerHaptic();
      return;
    }

    if (phase !== 'counting') return;

    const nextRep = currentRep + 1;
    triggerHaptic();

    if (nextRep > reps) {
      // Set complete
      if (currentSet < sets) {
        setPhase('set-rest');
        setRestTimeLeft(restSeconds);
        startRestTimer();
      } else {
        setPhase('complete');
        onComplete();
      }
    } else {
      setCurrentRep(nextRep);
    }
  };

  const startRestTimer = () => {
    let remaining = restSeconds;
    const interval = setInterval(() => {
      remaining--;
      setRestTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        setCurrentSet((s) => s + 1);
        setCurrentRep(0);
        setPhase('counting');
        setCurrentRep(1);
      }
    }, 1000);
  };

  const triggerHaptic = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  const handleReset = () => {
    setPhase('ready');
    setCurrentRep(0);
    setCurrentSet(1);
    setRestTimeLeft(restSeconds);
  };

  const ringSize = isKids ? 220 : 180;
  const strokeWidth = isKids ? 12 : 8;

  return (
    <div className="flex flex-col items-center" role="group" aria-label="Rep counter">
      {/* Phase label */}
      <AnimatePresence mode="wait">
        <motion.p
          key={phase}
          className={`font-bold mb-4 ${isKids ? 'text-2xl' : 'text-lg'}`}
          style={{ fontFamily: 'var(--font-heading)', color: 'var(--color-primary)' }}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          aria-live="polite"
        >
          {phase === 'ready' && (isKids ? 'Ready to count?' : 'Ready')}
          {phase === 'counting' && (isKids ? 'Tap after each rep!' : 'Tap to count')}
          {phase === 'set-rest' && (isKids ? 'Rest! 😌' : 'Rest between sets')}
          {phase === 'complete' && (isKids ? 'All done! 🎉' : 'Complete')}
        </motion.p>
      </AnimatePresence>

      {/* Main tap target / display */}
      {phase === 'set-rest' ? (
        /* Rest timer */
        <div className="mb-6">
          <ProgressRing
            progress={restSeconds > 0 ? 1 - restTimeLeft / restSeconds : 0}
            size={ringSize}
            strokeWidth={strokeWidth}
            color="var(--color-success)"
          >
            <div className="text-center">
              <span className={`block font-bold text-[var(--color-text)] ${isKids ? 'text-4xl' : 'text-3xl'}`}>
                {restTimeLeft}
              </span>
              <span className="text-xs text-[var(--color-text-muted)]">seconds rest</span>
            </div>
          </ProgressRing>
        </div>
      ) : (
        /* Tap area */
        <motion.button
          onClick={handleTap}
          className="mb-6 relative focus-visible:outline-none"
          whileTap={{ scale: 0.92 }}
          disabled={phase === 'complete'}
          aria-label={
            phase === 'ready'
              ? 'Tap to start counting'
              : phase === 'counting'
              ? `Rep ${currentRep} of ${reps}. Tap to count next rep.`
              : 'Exercise complete'
          }
        >
          <ProgressRing
            progress={phase === 'ready' ? 0 : progress}
            size={ringSize}
            strokeWidth={strokeWidth}
            color={phase === 'complete' ? 'var(--color-success)' : 'var(--color-primary)'}
          >
            <div className="text-center">
              {phase === 'ready' ? (
                <span className={`block text-[var(--color-primary)] ${isKids ? 'text-5xl' : 'text-4xl'}`}>
                  {isKids ? '👆' : '↑'}
                </span>
              ) : phase === 'complete' ? (
                <span className={`block text-[var(--color-success)] ${isKids ? 'text-5xl' : 'text-4xl'}`}>
                  ✓
                </span>
              ) : (
                <>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={currentRep}
                      className={`block font-bold text-[var(--color-text)] ${isKids ? 'text-6xl' : 'text-5xl'}`}
                      initial={{ scale: 1.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ type: 'spring' as const, stiffness: 400, damping: 15 }}
                    >
                      {currentRep}
                    </motion.span>
                  </AnimatePresence>
                  <span className="text-xs text-[var(--color-text-muted)] block mt-1">
                    of {reps}
                  </span>
                </>
              )}
            </div>
          </ProgressRing>

          {/* Tap ripple effect */}
          {phase === 'counting' && (
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-[var(--color-primary)]"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 0 }}
              key={`ripple-${currentRep}`}
              transition={{ duration: 0.4 }}
            />
          )}
        </motion.button>
      )}

      {/* Set counter */}
      {sets > 1 && (
        <div className="flex gap-6 mb-6 text-center">
          <div>
            <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider">Set</p>
            <p className={`font-bold text-[var(--color-text)] ${isKids ? 'text-xl' : 'text-lg'}`}>
              {currentSet} / {sets}
            </p>
          </div>
        </div>
      )}

      {/* Tap instruction for counting phase */}
      {phase === 'counting' && (
        <motion.p
          className={`text-[var(--color-text-muted)] mb-4 ${isKids ? 'text-base' : 'text-sm'}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {isKids ? 'Tap the circle after each rep!' : 'Tap after completing each rep'}
        </motion.p>
      )}

      {/* Controls */}
      <div className="flex gap-3">
        {phase === 'ready' && (
          <Button size="lg" onClick={handleTap}>
            {isKids ? "Start Counting! 💪" : 'Start'}
          </Button>
        )}

        {phase === 'counting' && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            {isKids ? 'Start Over 🔄' : 'Reset'}
          </Button>
        )}

        {phase === 'complete' && (
          <Button size="lg" onClick={onComplete}>
            {isKids ? 'Done! 🎉' : 'Continue'}
          </Button>
        )}
      </div>
    </div>
  );
}
