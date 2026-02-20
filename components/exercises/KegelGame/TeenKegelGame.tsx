'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { KegelGameProps } from './KegelGame';
import { useTranslation } from '@/hooks/useTranslation';
import Button from '@/components/ui/Button';
import ProgressRing from '@/components/ui/ProgressRing';

type GamePhase = 'ready' | 'playing' | 'rest' | 'results';

interface ActionResult {
  expected: 'squeeze' | 'release';
  wasCorrect: boolean;
  timingScore: number; // 0-1
}

export default function TeenKegelGame({
  gameType,
  reps,
  sets,
  restSeconds,
  gameConfig,
  onComplete,
}: KegelGameProps) {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [currentSet, setCurrentSet] = useState(1);
  const [currentAction, setCurrentAction] = useState<'squeeze' | 'release' | 'wait'>('wait');
  const [actionIndex, setActionIndex] = useState(0);
  const [isSqueezed, setIsSqueezed] = useState(false);
  const [restTime, setRestTime] = useState(restSeconds);
  const [results, setResults] = useState<ActionResult[]>([]);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdStartRef = useRef<number>(0);
  const holdIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const squeezeDuration = (gameConfig?.squeezeDurationMs as number) ?? 1000;
  const releaseDuration = (gameConfig?.releaseDurationMs as number) ?? 1000;
  const targetHoldMs = (gameConfig?.targetHoldMs as number) ?? squeezeDuration;

  // Generate action sequence
  const generatePattern = useCallback(() => {
    const actions: { type: 'squeeze' | 'release'; durationMs: number }[] = [];
    for (let i = 0; i < reps; i++) {
      if (gameType === 'hold-challenge') {
        actions.push({ type: 'squeeze', durationMs: targetHoldMs });
        actions.push({ type: 'release', durationMs: releaseDuration });
      } else {
        actions.push({ type: 'squeeze', durationMs: squeezeDuration });
        actions.push({ type: 'release', durationMs: releaseDuration });
      }
    }
    return actions;
  }, [gameType, reps, squeezeDuration, releaseDuration, targetHoldMs]);

  const pattern = useRef(generatePattern());
  const totalActions = pattern.current.length;

  // Action sequencer
  useEffect(() => {
    if (phase !== 'playing') return;

    if (actionIndex >= pattern.current.length) {
      if (currentSet < sets) {
        setPhase('rest');
        setRestTime(restSeconds);
      } else {
        setPhase('results');
      }
      return;
    }

    const action = pattern.current[actionIndex];
    setCurrentAction(action.type);
    setHoldProgress(0);

    const timer = setTimeout(() => {
      // Record result for this action
      if (action.type === 'squeeze') {
        const wasCorrect = isSqueezed;
        setResults((r) => [
          ...r,
          {
            expected: 'squeeze',
            wasCorrect,
            timingScore: wasCorrect ? 0.8 + Math.random() * 0.2 : 0.2,
          },
        ]);
      }
      setActionIndex((i) => i + 1);
    }, action.durationMs);

    return () => clearTimeout(timer);
  }, [phase, actionIndex, currentSet, sets, restSeconds, isSqueezed]);

  // Hold progress tracker
  useEffect(() => {
    if (phase !== 'playing' || currentAction !== 'squeeze') {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
      return;
    }

    const startTime = Date.now();
    holdStartRef.current = startTime;
    const duration = pattern.current[actionIndex]?.durationMs ?? 1000;

    holdIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      setHoldProgress(Math.min(elapsed / duration, 1));
    }, 50);

    return () => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, [phase, currentAction, actionIndex]);

  // Rest timer
  useEffect(() => {
    if (phase !== 'rest') return;
    if (restTime <= 0) {
      setCurrentSet((s) => s + 1);
      setActionIndex(0);
      setPhase('playing');
      return;
    }
    const timer = setTimeout(() => setRestTime((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, restTime]);

  const handleStart = () => {
    pattern.current = generatePattern();
    setPhase('playing');
    setResults([]);
    setActionIndex(0);
    setCurrentSet(1);
    setHoldProgress(0);
  };

  const handleSqueeze = () => setIsSqueezed(true);
  const handleRelease = () => setIsSqueezed(false);

  // Scoring
  const squeezeResults = results.filter((r) => r.expected === 'squeeze');
  const correctCount = squeezeResults.filter((r) => r.wasCorrect).length;
  const totalSqueezes = squeezeResults.length;
  const accuracy = totalSqueezes > 0 ? correctCount / totalSqueezes : 0;
  const avgTiming = squeezeResults.length > 0
    ? squeezeResults.reduce((sum, r) => sum + r.timingScore, 0) / squeezeResults.length
    : 0;
  const overallScore = Math.round((accuracy * 0.6 + avgTiming * 0.4) * 100);
  const isPerfect = accuracy >= 0.9 && avgTiming >= 0.8;

  const handleFinish = () => {
    onComplete(overallScore, isPerfect);
  };

  // Visual: orb glow intensity based on squeeze state
  const orbScale = isSqueezed ? 1.3 : 1.0;
  const orbOpacity = isSqueezed ? 1 : 0.6;

  return (
    <div className="flex flex-col items-center">
      <AnimatePresence mode="wait">
        {phase === 'ready' && (
          <motion.div
            key="ready"
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <h3 className="text-xl font-bold text-[var(--color-text)] mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              {gameType === 'hold-challenge' ? t('kegel_game_teens.title_hold') : t('kegel_game_teens.title_squeeze')}
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)] mb-2 max-w-sm">
              {t('kegel_game_teens.instructions')}
            </p>
            <p className="text-xs text-[var(--color-text-muted)] mb-6">
              {t('kegel_game_teens.reps_sets', { reps, sets: sets > 1 ? `${sets} sets` : '1 set' })}
            </p>
            <Button size="lg" onClick={handleStart}>
              {t('kegel_game_teens.start')}
            </Button>
          </motion.div>
        )}

        {phase === 'playing' && (
          <motion.div
            key="playing"
            className="flex flex-col items-center w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Action indicator */}
            <motion.p
              className={`mb-4 text-sm font-medium uppercase tracking-wider ${
                currentAction === 'squeeze'
                  ? 'text-[var(--color-primary)]'
                  : 'text-[var(--color-text-muted)]'
              }`}
              key={`${currentAction}-${actionIndex}`}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              aria-live="assertive"
              role="status"
            >
              {currentAction === 'squeeze' ? t('kegel_game_teens.squeeze') : t('kegel_game_teens.release')}
            </motion.p>

            {/* Orb visualization */}
            <div className="relative w-48 h-48 mb-6 flex items-center justify-center">
              {/* Outer glow */}
              <motion.div
                className="absolute rounded-full"
                style={{
                  background: `radial-gradient(circle, var(--color-primary)${isSqueezed ? '30' : '10'} 0%, transparent 70%)`,
                }}
                animate={{
                  width: 192 * orbScale,
                  height: 192 * orbScale,
                  opacity: orbOpacity,
                }}
                transition={{ type: 'spring' as const, stiffness: 200, damping: 15 }}
              />

              {/* Main orb */}
              <motion.div
                className="rounded-full border-2"
                style={{
                  borderColor: isSqueezed ? 'var(--color-primary)' : 'var(--color-border)',
                  background: isSqueezed
                    ? 'radial-gradient(circle, var(--color-primary-light), var(--color-primary))'
                    : 'radial-gradient(circle, var(--color-surface), var(--color-border))',
                }}
                animate={{
                  width: 120 * orbScale,
                  height: 120 * orbScale,
                }}
                transition={{ type: 'spring' as const, stiffness: 200, damping: 15 }}
              />

              {/* Inner core */}
              <motion.div
                className="absolute rounded-full"
                style={{
                  background: isSqueezed ? 'var(--color-primary)' : 'var(--color-border)',
                }}
                animate={{
                  width: 40 * orbScale,
                  height: 40 * orbScale,
                  opacity: isSqueezed ? 0.8 : 0.3,
                }}
                transition={{ type: 'spring' as const, stiffness: 200, damping: 15 }}
              />
            </div>

            {/* Timing bar */}
            {currentAction === 'squeeze' && (
              <div className="w-full max-w-xs mb-4">
                <div className="h-2 rounded-full bg-[var(--color-border)] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-[var(--color-primary)]"
                    style={{ width: `${holdProgress * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-[var(--color-text-muted)] mt-1">
                  <span>0s</span>
                  <span>{((pattern.current[actionIndex]?.durationMs ?? 0) / 1000).toFixed(1)}s</span>
                </div>
              </div>
            )}

            {/* Squeeze button */}
            <motion.button
              onPointerDown={handleSqueeze}
              onPointerUp={handleRelease}
              onPointerLeave={handleRelease}
              className={`w-full max-w-xs h-14 rounded-[var(--radius-lg)] font-medium text-base transition-all ${
                isSqueezed
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border)]'
              }`}
              whileTap={{ scale: 0.97 }}
              aria-label="Hold to squeeze"
            >
              {isSqueezed ? t('kegel_game_teens.button_active') : t('kegel_game_teens.button')}
            </motion.button>

            {/* Progress */}
            <p className="text-xs text-[var(--color-text-muted)] mt-4">
              {t('kegel_game_teens.progress', { setsText: sets > 1 ? `Set ${currentSet}/${sets} · ` : '', reps: `${Math.min(Math.floor(actionIndex / 2) + 1, reps)}/${reps}`, repPlural: reps === 1 ? '' : 's' })}
            </p>
          </motion.div>
        )}

        {phase === 'rest' && (
          <motion.div
            key="rest"
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <h3 className="text-lg font-bold text-[var(--color-text)] mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {t('kegel_game_teens.rest_title')}
            </h3>
            <ProgressRing
              progress={restSeconds > 0 ? 1 - restTime / restSeconds : 0}
              size={120}
              strokeWidth={6}
              color="var(--color-success)"
            >
              <span className="text-2xl font-bold text-[var(--color-text)]">{restTime}</span>
            </ProgressRing>
            <p className="text-sm text-[var(--color-text-muted)] mt-4">
              {t('kegel_game_teens.rest_text', { current: currentSet + 1 })}
            </p>
          </motion.div>
        )}

        {phase === 'results' && (
          <motion.div
            key="results"
            className="text-center w-full max-w-sm"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h3 className="text-xl font-bold text-[var(--color-text)] mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {t('kegel_game_teens.results_title')}
            </h3>

            {/* Score ring */}
            <div className="flex justify-center mb-6">
              <ProgressRing
                progress={overallScore / 100}
                size={140}
                strokeWidth={8}
                color={overallScore >= 80 ? 'var(--color-success)' : overallScore >= 60 ? 'var(--color-primary)' : 'var(--color-warning)'}
              >
                <div className="text-center">
                  <span className="text-3xl font-bold text-[var(--color-text)]">{overallScore}</span>
                  <span className="block text-xs text-[var(--color-text-muted)]">/ 100</span>
                </div>
              </ProgressRing>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3 rounded-[var(--radius-md)] bg-[var(--color-surface)] text-center">
                <p className="text-lg font-bold text-[var(--color-text)]">{Math.round(accuracy * 100)}%</p>
                <p className="text-xs text-[var(--color-text-muted)]">{t('kegel_game_teens.accuracy')}</p>
              </div>
              <div className="p-3 rounded-[var(--radius-md)] bg-[var(--color-surface)] text-center">
                <p className="text-lg font-bold text-[var(--color-text)]">{correctCount}/{totalSqueezes}</p>
                <p className="text-xs text-[var(--color-text-muted)]">{t('kegel_game_teens.correct')}</p>
              </div>
            </div>

            {isPerfect && (
              <motion.p
                className="text-sm text-[var(--color-success)] font-medium mb-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                {t('kegel_game_teens.perfect')}
              </motion.p>
            )}

            <div className="flex gap-3 justify-center">
              <Button onClick={handleFinish}>
                {t('kegel_game_teens.continue')}
              </Button>
              <Button variant="outline" onClick={handleStart}>
                {t('kegel_game_teens.try_again')}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
