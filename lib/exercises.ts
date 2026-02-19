import { Condition, Exercise, Phase } from '@/lib/types';

// Import all exercise JSON files
import bellyBreathing from '@/content/exercises/belly-breathing.json';
import iluMassage from '@/content/exercises/ilu-massage.json';
import deadBugs from '@/content/exercises/dead-bugs.json';
import squattyPotty from '@/content/exercises/squatty-potty.json';
import bridgePose from '@/content/exercises/bridge-pose.json';
import pelvicTilts from '@/content/exercises/pelvic-tilts.json';
import kegelsQuickFlicks from '@/content/exercises/kegels-quick-flicks.json';
import kegelsLongHolds from '@/content/exercises/kegels-long-holds.json';
import happyBaby from '@/content/exercises/happy-baby.json';
import childsPose from '@/content/exercises/childs-pose.json';

const exerciseModules = [
  bellyBreathing,
  iluMassage,
  deadBugs,
  squattyPotty,
  bridgePose,
  pelvicTilts,
  kegelsQuickFlicks,
  kegelsLongHolds,
  happyBaby,
  childsPose,
];

/**
 * Get all exercises from the catalog.
 */
export function getAllExercises(): Exercise[] {
  return exerciseModules as Exercise[];
}

/**
 * Get a single exercise by slug.
 */
export function getExerciseBySlug(slug: string): Exercise | undefined {
  return getAllExercises().find((ex) => ex.slug === slug);
}

/**
 * Get a single exercise by id.
 */
export function getExerciseById(id: string): Exercise | undefined {
  return getAllExercises().find((ex) => ex.id === id);
}

/**
 * Filter exercises by conditions and phase.
 */
export function getExercisesForPathway(
  conditions: Condition[],
  phase?: Phase
): Exercise[] {
  return getAllExercises().filter((ex) => {
    const matchesCondition = ex.conditions.some((c) =>
      conditions.includes(c)
    );
    const matchesPhase = phase ? ex.phases.includes(phase) : true;
    return matchesCondition && matchesPhase;
  });
}

/**
 * Get exercises by their IDs (preserving order).
 */
export function getExercisesByIds(ids: string[]): Exercise[] {
  const allExercises = getAllExercises();
  return ids
    .map((id) => allExercises.find((ex) => ex.id === id))
    .filter((ex): ex is Exercise => ex !== undefined);
}
