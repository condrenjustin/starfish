'use client';

import { use, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/stores/useAppStore';
import { getExerciseBySlug, getAllExercises } from '@/lib/exercises';
import { getExerciseConfig } from '@/lib/progression';
import Container from '@/components/ui/Container';
import Button from '@/components/ui/Button';
import ExercisePlayer from '@/components/exercises/ExercisePlayer';

export default function ExerciseDetailPage({
  params,
}: {
  params: Promise<{ exerciseSlug: string }>;
}) {
  const { exerciseSlug } = use(params);
  const router = useRouter();
  const ageMode = useAppStore((s) => s.ageMode);
  const currentPhase = useAppStore((s) => s.currentPhase);
  const isKids = ageMode === 'kids';

  const [showPlayer, setShowPlayer] = useState(false);

  const exercise = getExerciseBySlug(exerciseSlug);

  if (!exercise) {
    return (
      <Container size="sm" className="py-12 text-center">
        <h1 className="text-xl font-bold text-[var(--color-text)]">Exercise not found</h1>
        <p className="text-[var(--color-text-secondary)] mt-2 mb-4">
          We couldn&apos;t find that exercise.
        </p>
        <Button variant="outline" onClick={() => router.push('/exercises')}>
          Browse Exercises
        </Button>
      </Container>
    );
  }

  const instructions = isKids ? exercise.instructions.kids : exercise.instructions.teens;
  const config = getExerciseConfig(exercise, currentPhase);

  // Find next/prev exercises for navigation
  const allExercises = getAllExercises();
  const currentIdx = allExercises.findIndex((e) => e.slug === exerciseSlug);
  const nextExercise = currentIdx < allExercises.length - 1 ? allExercises[currentIdx + 1] : null;

  const interactionLabels: Record<string, { icon: string; label: string; color: string }> = {
    timer: { icon: '⏱️', label: 'Timed Hold', color: 'bg-blue-100 text-blue-700' },
    'rep-counter': { icon: '🔢', label: 'Rep Counter', color: 'bg-green-100 text-green-700' },
    'breathing-guide': { icon: '🌬️', label: 'Breathing Guide', color: 'bg-teal-100 text-teal-700' },
    game: { icon: '🎮', label: 'Interactive Game', color: 'bg-purple-100 text-purple-700' },
    static: { icon: '📖', label: 'Educational Guide', color: 'bg-gray-100 text-gray-600' },
  };

  const interactionInfo = interactionLabels[exercise.interaction.type] || interactionLabels.static;

  // Show the full exercise player
  if (showPlayer) {
    return (
      <Container size="sm" className="py-4">
        {/* Back button */}
        <button
          onClick={() => setShowPlayer(false)}
          className="mb-4 flex items-center gap-1 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text)] transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 4L6 8L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to details
        </button>

        <ExercisePlayer
          exercise={exercise}
          phase={currentPhase}
          onComplete={() => {
            if (nextExercise) {
              router.push(`/program/${nextExercise.slug}`);
            } else {
              router.push('/exercises');
            }
          }}
        />
      </Container>
    );
  }

  // Exercise detail view
  return (
    <Container size="sm" className="py-6">
      {/* Back nav */}
      <button
        onClick={() => router.back()}
        className="mb-6 flex items-center gap-1 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text)] transition-colors"
        aria-label="Go back"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M10 4L6 8L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </button>

      {/* Exercise header */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium mb-3 ${interactionInfo.color}`}>
          {interactionInfo.icon} {interactionInfo.label}
        </span>

        <h1
          className={`font-bold text-[var(--color-text)] mb-3 ${isKids ? 'text-3xl' : 'text-2xl'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {exercise.name}
        </h1>

        <p className={`text-[var(--color-text-secondary)] mb-6 ${isKids ? 'text-lg leading-relaxed' : 'text-base'}`}>
          {instructions.overview}
        </p>
      </motion.div>

      {/* Config summary */}
      {(config.reps || config.sets || config.holdSeconds || config.cycles || config.inhaleSeconds) && (
        <motion.div
          className="flex gap-2 mb-6 flex-wrap"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {config.inhaleSeconds && <ConfigPill label="Inhale" value={`${config.inhaleSeconds}s`} />}
          {config.exhaleSeconds && <ConfigPill label="Exhale" value={`${config.exhaleSeconds}s`} />}
          {config.cycles && <ConfigPill label="Cycles" value={`${config.cycles}`} />}
          {config.holdSeconds && !config.inhaleSeconds && <ConfigPill label="Hold" value={`${config.holdSeconds}s`} />}
          {config.restSeconds && <ConfigPill label="Rest" value={`${config.restSeconds}s`} />}
          {config.reps && <ConfigPill label="Reps" value={`${config.reps}`} />}
          {config.sets && config.sets > 1 && <ConfigPill label="Sets" value={`${config.sets}`} />}
          <span className="px-3 py-1.5 rounded-[var(--radius-md)] text-xs text-[var(--color-text-muted)] bg-[var(--color-surface)] capitalize">
            {currentPhase} phase
          </span>
        </motion.div>
      )}

      {/* Start exercise button */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <Button
          size="lg"
          fullWidth
          onClick={() => setShowPlayer(true)}
        >
          {exercise.interaction.type === 'static'
            ? isKids ? 'Read the Guide 📖' : 'View Guide'
            : isKids ? 'Start Exercise! 🚀' : 'Start Exercise'}
        </Button>
      </motion.div>

      {/* Instructions preview */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2
          className={`font-semibold text-[var(--color-text)] mb-4 ${isKids ? 'text-xl' : 'text-lg'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {isKids ? 'How to do it:' : 'Instructions'}
        </h2>
        <ol className="space-y-3" role="list">
          {instructions.steps.map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-[var(--color-primary)] text-white text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <p className={`text-[var(--color-text)] pt-0.5 leading-relaxed ${isKids ? 'text-base' : 'text-sm'}`}>
                {step}
              </p>
            </li>
          ))}
        </ol>
      </motion.div>

      {/* Tips */}
      <motion.div
        className="mb-8 p-5 rounded-[var(--radius-lg)] bg-[var(--color-primary)]/5 border border-[var(--color-primary)]/10"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className={`font-semibold text-[var(--color-text)] mb-3 ${isKids ? 'text-base' : 'text-sm'}`}>
          {isKids ? '💡 Helpful Tips' : 'Tips'}
        </h3>
        <ul className="space-y-2" role="list">
          {instructions.tips.map((tip, i) => (
            <li key={i} className={`flex gap-2 ${isKids ? 'text-base' : 'text-sm'} text-[var(--color-text-secondary)]`}>
              <span className="text-[var(--color-primary)] flex-shrink-0">•</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </motion.div>

      {/* Parent notes (kids mode only) */}
      {isKids && instructions.parentNotes && (
        <motion.div
          className="mb-8 p-5 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-elevated)]"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <h3 className="font-semibold text-[var(--color-text)] mb-2 text-base">
            👨‍👩‍👧 Notes for Parents
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
            {instructions.parentNotes}
          </p>
        </motion.div>
      )}

      {/* Clinical info (teens only) */}
      {!isKids && (
        <motion.details
          className="mb-8 rounded-[var(--radius-md)] border border-[var(--color-border)] overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
        >
          <summary className="px-4 py-3 text-sm font-medium text-[var(--color-text-secondary)] cursor-pointer hover:bg-[var(--color-surface)] transition-colors">
            Clinical information
          </summary>
          <div className="px-4 pb-4 text-sm text-[var(--color-text-muted)] space-y-2">
            <p><strong>Target muscles:</strong> {exercise.clinical.targetMuscles.join(', ')}</p>
            <p><strong>Purpose:</strong> {exercise.clinical.purpose}</p>
            {exercise.clinical.contraindications && (
              <p><strong>Contraindications:</strong> {exercise.clinical.contraindications.join(', ')}</p>
            )}
            <p className="text-xs"><strong>Source:</strong> {exercise.clinical.source}</p>
          </div>
        </motion.details>
      )}
    </Container>
  );
}

function ConfigPill({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-md)] bg-[var(--color-surface)] text-sm">
      <span className="text-[var(--color-text-muted)]">{label}</span>
      <span className="font-semibold text-[var(--color-text)]">{value}</span>
    </span>
  );
}
