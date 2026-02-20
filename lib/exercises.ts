import { Condition, Exercise, Phase, Language } from '@/lib/types';

// Import all exercise JSON files (English source)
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

// Import exercise translations
import esExercises from '@/content/exercises/translations/es.json';
import yiExercises from '@/content/exercises/translations/yi.json';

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

// Translation overlay map
const exerciseTranslations: Record<string, Record<string, Partial<Exercise>>> = {
  es: esExercises as Record<string, Partial<Exercise>>,
  yi: yiExercises as Record<string, Partial<Exercise>>,
};

/**
 * Apply language translation overlay to an exercise.
 */
function applyTranslation(exercise: Exercise, lang: Language): Exercise {
  if (lang === 'en') return exercise;
  const translations = exerciseTranslations[lang];
  if (!translations) return exercise;
  const t = translations[exercise.slug];
  if (!t) return exercise;
  return {
    ...exercise,
    name: (t.name as string) || exercise.name,
    description: (t.description as string) || exercise.description,
    instructions: t.instructions || exercise.instructions,
    clinical: t.clinical || exercise.clinical,
  };
}

/**
 * Get all exercises from the catalog.
 */
export function getAllExercises(lang: Language = 'en'): Exercise[] {
  return (exerciseModules as Exercise[]).map((ex) => applyTranslation(ex, lang));
}

/**
 * Get a single exercise by slug.
 */
export function getExerciseBySlug(slug: string, lang: Language = 'en'): Exercise | undefined {
  return getAllExercises(lang).find((ex) => ex.slug === slug);
}

/**
 * Get a single exercise by id.
 */
export function getExerciseById(id: string, lang: Language = 'en'): Exercise | undefined {
  return getAllExercises(lang).find((ex) => ex.id === id);
}

/**
 * Filter exercises by conditions and phase.
 */
export function getExercisesForPathway(
  conditions: Condition[],
  phase?: Phase,
  lang: Language = 'en'
): Exercise[] {
  return getAllExercises(lang).filter((ex) => {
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
export function getExercisesByIds(ids: string[], lang: Language = 'en'): Exercise[] {
  const allExercises = getAllExercises(lang);
  return ids
    .map((id) => allExercises.find((ex) => ex.id === id))
    .filter((ex): ex is Exercise => ex !== undefined);
}
