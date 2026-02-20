'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { KegelGameProps } from './KegelGame';
import { useTranslation } from '@/hooks/useTranslation';
import Button from '@/components/ui/Button';

type GamePhase = 'ready' | 'playing' | 'rest' | 'results';

interface GameAction {
  type: 'squeeze' | 'release';
  durationMs: number;
}

export default function KidsKegelGame({
  gameType,
  reps,
  sets,
  restSeconds,
  gameConfig,
  onComplete,
}: KegelGameProps) {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);

  const [phase, setPhase] = useState<GamePhase>('ready');
  const [currentSet, setCurrentSet] = useState(1);
  const [score, setScore] = useState(0);
  const [maxScore, setMaxScore] = useState(0);
  const [currentAction, setCurrentAction] = useState<'squeeze' | 'release' | 'wait'>('wait');
  const [isSqueezed, setIsSqueezed] = useState(false);
  const [actionIndex, setActionIndex] = useState(0);
  const [restTime, setRestTime] = useState(restSeconds);
  const [starsEarned, setStarsEarned] = useState(0);
  const [hitCount, setHitCount] = useState(0);

  // Game state refs for canvas animation
  const starfishY = useRef(0.7); // 0 = top, 1 = ground
  const targetY = useRef(0.7);
  const obstacles = useRef<{ x: number; type: 'wave' | 'coral' | 'shell' }[]>([]);
  const bgOffset = useRef(0);

  const squeezeDuration = (gameConfig?.squeezeDurationMs as number) ?? 1000;
  const releaseDuration = (gameConfig?.releaseDurationMs as number) ?? 1000;

  // Generate action pattern
  const generatePattern = useCallback((): GameAction[] => {
    const actions: GameAction[] = [];
    for (let i = 0; i < reps; i++) {
      if (gameType === 'squeeze-release') {
        actions.push({ type: 'squeeze', durationMs: squeezeDuration });
        actions.push({ type: 'release', durationMs: releaseDuration });
      } else if (gameType === 'hold-challenge') {
        const holdMs = (gameConfig?.targetHoldMs as number) ?? 5000;
        actions.push({ type: 'squeeze', durationMs: holdMs });
        actions.push({ type: 'release', durationMs: releaseDuration });
      } else {
        actions.push({ type: 'squeeze', durationMs: squeezeDuration });
        actions.push({ type: 'release', durationMs: releaseDuration });
      }
    }
    return actions;
  }, [gameType, reps, squeezeDuration, releaseDuration, gameConfig]);

  const pattern = useRef<GameAction[]>(generatePattern());

  // Canvas rendering
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.6);
    skyGrad.addColorStop(0, '#87CEEB');
    skyGrad.addColorStop(1, '#E0F4FF');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h * 0.6);

    // Ocean
    const oceanGrad = ctx.createLinearGradient(0, h * 0.55, 0, h);
    oceanGrad.addColorStop(0, '#38BDF8');
    oceanGrad.addColorStop(1, '#0284C7');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, h * 0.55, w, h * 0.45);

    // Waves
    ctx.strokeStyle = '#7DD3FC';
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row++) {
      ctx.beginPath();
      const waveY = h * 0.58 + row * 25;
      for (let x = 0; x <= w; x += 5) {
        const y = waveY + Math.sin((x + bgOffset.current + row * 40) * 0.03) * 8;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Sand bottom
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(0, h * 0.85, w, h * 0.15);

    // Ground line
    const groundY = h * 0.82;

    // Obstacles
    for (const obs of obstacles.current) {
      const ox = obs.x - bgOffset.current * 0.5;
      if (ox < -30 || ox > w + 30) continue;

      if (obs.type === 'wave') {
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(ox, groundY - 15, 20, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#7DD3FC';
        ctx.beginPath();
        ctx.arc(ox, groundY - 15, 14, Math.PI, 0);
        ctx.fill();
      } else if (obs.type === 'coral') {
        ctx.fillStyle = '#FB7185';
        ctx.beginPath();
        ctx.moveTo(ox - 12, groundY);
        ctx.lineTo(ox - 5, groundY - 30);
        ctx.lineTo(ox, groundY - 10);
        ctx.lineTo(ox + 5, groundY - 25);
        ctx.lineTo(ox + 12, groundY);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(ox, groundY - 8, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath();
        ctx.arc(ox, groundY - 8, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Starfish character
    const sY = groundY - 20 - (1 - starfishY.current) * (groundY - 60);
    const sX = w * 0.25;
    const size = 22;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.beginPath();
    ctx.ellipse(sX, groundY - 2, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw starfish body
    const drawStar = (cx: number, cy: number, r: number) => {
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (i * 72 - 90) * (Math.PI / 180);
        const tipX = cx + Math.cos(angle) * r;
        const tipY = cy + Math.sin(angle) * r;
        const nextAngle = ((i * 72 + 36) - 90) * (Math.PI / 180);
        const innerX = cx + Math.cos(nextAngle) * (r * 0.45);
        const innerY = cy + Math.sin(nextAngle) * (r * 0.45);
        if (i === 0) ctx.moveTo(tipX, tipY);
        else ctx.lineTo(tipX, tipY);
        ctx.lineTo(innerX, innerY);
      }
      ctx.closePath();
      ctx.fill();

      // Face
      ctx.fillStyle = '#1C1917';
      ctx.beginPath();
      ctx.arc(cx - 4, cy - 2, 2, 0, Math.PI * 2);
      ctx.arc(cx + 4, cy - 2, 2, 0, Math.PI * 2);
      ctx.fill();

      // Smile
      ctx.strokeStyle = '#1C1917';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy + 1, 4, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();

      // Blush
      ctx.fillStyle = 'rgba(252, 165, 165, 0.4)';
      ctx.beginPath();
      ctx.ellipse(cx - 8, cy + 2, 3, 2, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 8, cy + 2, 3, 2, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    drawStar(sX, sY, size);

    // Squeeze indicator
    if (currentAction === 'squeeze') {
      ctx.fillStyle = 'rgba(249, 115, 22, 0.15)';
      ctx.beginPath();
      ctx.arc(sX, sY, size + 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Score display
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 16px Nunito, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Score: ${score}`, w - 16, 28);

    // Stars
    for (let i = 0; i < 3; i++) {
      ctx.font = '18px sans-serif';
      ctx.fillText(i < starsEarned ? '⭐' : '☆', w - 16 - (2 - i) * 24, 52);
    }
  }, [currentAction, score, starsEarned]);

  // Animation loop
  useEffect(() => {
    if (phase !== 'playing') return;

    const animate = () => {
      // Lerp starfish position
      starfishY.current += (targetY.current - starfishY.current) * 0.12;
      bgOffset.current += 1.5;

      drawCanvas();
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [phase, drawCanvas]);

  // Action sequencer
  useEffect(() => {
    if (phase !== 'playing') return;

    const actions = pattern.current;
    if (actionIndex >= actions.length) {
      // Round complete
      if (currentSet < sets) {
        setPhase('rest');
        setRestTime(restSeconds);
      } else {
        // Game over
        const totalActions = actions.filter(a => a.type === 'squeeze').length;
        const pct = totalActions > 0 ? hitCount / totalActions : 0;
        const stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : 1;
        setStarsEarned(stars);
        setPhase('results');
      }
      return;
    }

    const action = actions[actionIndex];
    setCurrentAction(action.type);
    targetY.current = action.type === 'squeeze' ? 0.15 : 0.7;

    const timer = setTimeout(() => {
      setActionIndex((i) => i + 1);
    }, action.durationMs);

    return () => clearTimeout(timer);
  }, [phase, actionIndex, currentSet, sets, restSeconds, hitCount]);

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

  // Generate obstacles
  useEffect(() => {
    const obs: typeof obstacles.current = [];
    const types: ('wave' | 'coral' | 'shell')[] = ['wave', 'coral', 'shell'];
    for (let i = 0; i < 20; i++) {
      obs.push({
        x: 200 + i * 150 + Math.random() * 60,
        type: types[Math.floor(Math.random() * types.length)],
      });
    }
    obstacles.current = obs;
  }, []);

  // Handle squeeze input
  const handleSqueeze = () => {
    setIsSqueezed(true);
    if (currentAction === 'squeeze') {
      setScore((s) => s + 10);
      setHitCount((c) => c + 1);
      setMaxScore((m) => m + 10);
    }
  };

  const handleRelease = () => {
    setIsSqueezed(false);
  };

  const handleStart = () => {
    pattern.current = generatePattern();
    setPhase('playing');
    setScore(0);
    setHitCount(0);
    setActionIndex(0);
    setCurrentSet(1);
    setStarsEarned(0);
    setMaxScore(0);
  };

  const handleFinish = () => {
    const totalActions = pattern.current.filter(a => a.type === 'squeeze').length * sets;
    const pct = totalActions > 0 ? hitCount / totalActions : 0;
    onComplete(score, pct >= 0.9);
  };

  // Canvas sizing
  const canvasWidth = 400;
  const canvasHeight = 280;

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
            <h3 className="text-2xl font-bold text-[var(--color-secondary)] mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              {t('kegel_game_kids.title')}
            </h3>
            <p className="text-[var(--color-text-secondary)] mb-2 max-w-sm">
              {t('kegel_game_kids.instructions')}
            </p>
            <p className="text-sm text-[var(--color-text-muted)] mb-6">
              {t('kegel_game_kids.reps_rounds', { reps, rounds: sets > 1 ? `${sets} rounds` : '1 round' })}
            </p>
            <Button size="lg" onClick={handleStart}>
              {t('kegel_game_kids.play')}
            </Button>
          </motion.div>
        )}

        {phase === 'playing' && (
          <motion.div
            key="playing"
            className="flex flex-col items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Action prompt */}
            <motion.div
              className={`mb-3 px-6 py-2 rounded-full text-lg font-bold ${
                currentAction === 'squeeze'
                  ? 'bg-[var(--color-secondary)] text-white'
                  : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)]'
              }`}
              key={`${currentAction}-${actionIndex}`}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
            >
              {currentAction === 'squeeze' ? t('kegel_game_kids.squeeze') : t('kegel_game_kids.release')}
            </motion.div>

            {/* Canvas */}
            <canvas
              ref={canvasRef}
              width={canvasWidth}
              height={canvasHeight}
              className="rounded-[var(--radius-lg)] border-2 border-[var(--color-border)] bg-sky-100 max-w-full"
              style={{ touchAction: 'none' }}
              role="img"
              aria-label="Starfish jumping game — squeeze to make the starfish jump over obstacles"
            />

            {/* Squeeze button */}
            <motion.button
              onPointerDown={handleSqueeze}
              onPointerUp={handleRelease}
              onPointerLeave={handleRelease}
              className={`mt-4 w-48 h-16 rounded-[var(--radius-xl)] font-bold text-lg transition-colors touch-target ${
                isSqueezed
                  ? 'bg-[var(--color-secondary)] text-white scale-95'
                  : 'bg-[var(--color-primary)] text-white'
              }`}
              whileTap={{ scale: 0.9 }}
              aria-label="Squeeze and hold for kegel exercise"
            >
              {isSqueezed ? t('kegel_game_kids.button_active') : t('kegel_game_kids.button_ready')}
            </motion.button>

            {/* Progress */}
            <p className="text-xs text-[var(--color-text-muted)] mt-3">
              {t('kegel_game_kids.progress', { setsText: sets > 1 ? `Round ${currentSet}/${sets} · ` : '', current: Math.min(actionIndex + 1, pattern.current.length), total: pattern.current.length })}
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
            <h3 className="text-xl font-bold text-[var(--color-success)] mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
              {t('kegel_game_kids.rest_title')}
            </h3>
            <p className="text-4xl font-bold text-[var(--color-text)] mb-2">{restTime}</p>
            <p className="text-sm text-[var(--color-text-muted)]">
              {t('kegel_game_kids.rest_text', { current: currentSet + 1 })}
            </p>
          </motion.div>
        )}

        {phase === 'results' && (
          <motion.div
            key="results"
            className="text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h3 className="text-2xl font-bold text-[var(--color-secondary)] mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
              {starsEarned === 3 ? t('kegel_game_kids.results_perfect') : starsEarned === 2 ? t('kegel_game_kids.results_great') : t('kegel_game_kids.results_nice')}
            </h3>

            {/* Stars */}
            <div className="flex justify-center gap-3 my-4">
              {[1, 2, 3].map((star) => (
                <motion.span
                  key={star}
                  className={`text-4xl ${star <= starsEarned ? '' : 'opacity-20'}`}
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2 + star * 0.15, type: 'spring' as const, stiffness: 300, damping: 10 }}
                >
                  ⭐
                </motion.span>
              ))}
            </div>

            <p className="text-lg font-bold text-[var(--color-text)] mb-1">{t('kegel_game_kids.results_score', { score })}</p>
            <p className="text-sm text-[var(--color-text-muted)] mb-6">
              {t('kegel_game_kids.results_squeezes', { count: hitCount })}
            </p>

            <div className="flex gap-3 justify-center">
              <Button onClick={handleFinish}>
                {t('kegel_game_kids.continue')}
              </Button>
              <Button variant="outline" onClick={handleStart}>
                {t('kegel_game_kids.play_again')}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
