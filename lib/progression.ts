import { Exercise, Phase } from '@/lib/types';
import { PHASES } from '@/config/phases';

/**
 * Get exercise config with phase-specific overrides applied.
 * From spec §6.2
 */
export function getExerciseConfig(
  exercise: Exercise,
  currentPhase: Phase
): Exercise['interaction']['config'] {
  const base = exercise.interaction.config;
  const overrides = exercise.interaction.progressionOverrides?.[currentPhase];
  return { ...base, ...overrides };
}

/**
 * Determine the recommended phase based on program start date.
 */
export function getRecommendedPhase(programStartDate: string | null): Phase {
  if (!programStartDate) return 'foundation';

  const start = new Date(programStartDate);
  const now = new Date();
  const daysSinceStart = Math.floor(
    (now.getTime() - start.getTime()) / 86400000
  );
  const weeksSinceStart = daysSinceStart / 7;

  if (weeksSinceStart < PHASES.foundation.durationWeeks) {
    return 'foundation';
  }
  if (
    weeksSinceStart <
    PHASES.foundation.durationWeeks + PHASES.building.durationWeeks
  ) {
    return 'building';
  }
  return 'maintenance';
}

/**
 * Get the number of exercises per day for a given phase.
 */
export function getExercisesPerDay(phase: Phase): number {
  return PHASES[phase].exercisesPerDay;
}
