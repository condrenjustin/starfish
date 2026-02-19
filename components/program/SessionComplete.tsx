'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/stores/useAppStore';
import Button from '@/components/ui/Button';
import StarfishMascot from '@/components/ui/StarfishMascot';
import { checkNewBadges } from '@/lib/gamification';

interface SessionCompleteProps {
  onClose?: () => void;
}

export default function SessionComplete({ onClose }: SessionCompleteProps) {
  const router = useRouter();
  const ageMode = useAppStore((s) => s.ageMode);
  const completeSession = useAppStore((s) => s.completeSession);
  const earnBadges = useAppStore((s) => s.earnBadges);
  const currentStreak = useAppStore((s) => s.currentStreak);
  const completedSessions = useAppStore((s) => s.completedSessions);
  const currentPhase = useAppStore((s) => s.currentPhase);
  const earnedBadges = useAppStore((s) => s.earnedBadges);
  const isKids = ageMode === 'kids';

  // Mark today as completed on mount
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    completeSession(today);
  }, [completeSession]);

  // Check for new badges
  const newBadges = checkNewBadges({
    completedSessions,
    currentStreak,
    currentPhase,
    earnedBadges,
  });

  // Earn newly unlocked badges
  useEffect(() => {
    if (newBadges.length > 0) {
      earnBadges(newBadges.map((b) => b.id));
    }
  }, [newBadges.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDone = () => {
    if (onClose) {
      onClose();
    } else {
      router.push('/program');
    }
  };

  // Star rating based on streak
  const stars = currentStreak >= 7 ? 3 : currentStreak >= 3 ? 2 : 1;

  return (
    <div className="fixed inset-0 z-50 bg-[var(--color-background)]/95 flex items-center justify-center p-6">
      <motion.div
        className="w-full max-w-md text-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring' as const, stiffness: 200, damping: 15 }}
      >
        {isKids ? (
          <>
            {/* Starfish celebration */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring' as const, stiffness: 150, damping: 10 }}
            >
              <StarfishMascot size={140} expression="excited" />
            </motion.div>

            <motion.h2
              className="text-3xl font-extrabold text-[var(--color-secondary)] mt-4 mb-2"
              style={{ fontFamily: 'var(--font-heading)' }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              Amazing job! 🎉
            </motion.h2>

            {/* Stars */}
            <motion.div
              className="flex justify-center gap-2 my-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {[1, 2, 3].map((star) => (
                <motion.span
                  key={star}
                  className={`text-4xl ${star <= stars ? '' : 'opacity-20'}`}
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    delay: 0.3 + star * 0.15,
                    type: 'spring' as const,
                    stiffness: 300,
                    damping: 10,
                  }}
                >
                  ⭐
                </motion.span>
              ))}
            </motion.div>
          </>
        ) : (
          <>
            {/* Clean checkmark */}
            <motion.div
              className="w-20 h-20 mx-auto mb-4 rounded-full bg-[var(--color-success)]/10 flex items-center justify-center"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring' as const, stiffness: 200, damping: 12 }}
            >
              <motion.svg
                width="40"
                height="40"
                viewBox="0 0 40 40"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
              >
                <motion.path
                  d="M10 20L17 27L30 13"
                  stroke="var(--color-success)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                />
              </motion.svg>
            </motion.div>

            <motion.h2
              className="text-xl font-bold text-[var(--color-text)] mb-2"
              style={{ fontFamily: 'var(--font-heading)' }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              Session complete
            </motion.h2>
          </>
        )}

        {/* Streak info */}
        <motion.p
          className="text-[var(--color-text-secondary)] mb-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {currentStreak > 1
            ? isKids
              ? `🔥 ${currentStreak} days in a row! Keep going!`
              : `${currentStreak} day streak`
            : isKids
            ? "You did your first exercise today! Let's keep it up!"
            : 'Great start. Come back tomorrow to build your streak.'}
        </motion.p>

        {/* Encouragement */}
        <motion.p
          className="text-sm text-[var(--color-text-muted)] mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {isKids
            ? 'Starfish are strong — and so are you!'
            : 'Consistency is what matters most. Nice work.'}
        </motion.p>

        {/* New badges */}
        {newBadges.length > 0 && (
          <motion.div
            className="mb-6 p-4 rounded-[var(--radius-lg)] bg-[var(--color-secondary)]/10 border border-[var(--color-secondary)]/20"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <p className="font-semibold text-[var(--color-text)] text-sm mb-2">
              {isKids ? '🏆 New Badge Earned!' : 'New Badge'}
            </p>
            {newBadges.map((badge) => (
              <p key={badge.id} className="text-sm text-[var(--color-text-secondary)]">
                <strong>{badge.name}</strong> — {badge.description}
              </p>
            ))}
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          className="space-y-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Button size="lg" fullWidth onClick={handleDone}>
            {isKids ? 'Back to Home 🏠' : 'Done'}
          </Button>
          <Button
            variant="ghost"
            size="md"
            fullWidth
            onClick={() => router.push('/progress')}
          >
            {isKids ? 'See My Progress ⭐' : 'View Progress'}
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
