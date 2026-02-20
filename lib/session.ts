import { Condition, DailySession, Exercise, Language, Phase } from '@/lib/types';
import { getAllExercises } from '@/lib/exercises';
import { getExerciseConfig } from '@/lib/progression';
import { WARMUP_IDS, COOLDOWN_IDS } from '@/config/pathways';
import { PHASES } from '@/config/phases';

/**
 * Generate a deterministic daily session.
 * From spec §9.4 — Daily Session Generation
 */
export function generateDailySession(
  dayNumber: number,
  pathway: Condition[],
  phase: Phase,
  lang: Language = 'en'
): DailySession {
  const exerciseCatalog = getAllExercises(lang);

  // 1. Filter exercises by pathway conditions and current phase
  const available = exerciseCatalog.filter(
    (ex) =>
      ex.conditions.some((c) => pathway.includes(c)) &&
      ex.phases.includes(phase)
  );

  // 2. Separate warmup/cooldown from core exercises
  const warmup = available.filter((ex) => WARMUP_IDS.includes(ex.id));
  const cooldown = available.filter((ex) => COOLDOWN_IDS.includes(ex.id));
  const core = available.filter(
    (ex) => !WARMUP_IDS.includes(ex.id) && !COOLDOWN_IDS.includes(ex.id)
  );

  // 3. Rotate core exercises based on day number
  const exercisesPerDay = PHASES[phase].exercisesPerDay;
  const todayCore = rotateAndSelect(core, dayNumber, exercisesPerDay);

  // 4. Apply phase-specific config overrides
  const configured = todayCore.map((ex) => ({
    ...ex,
    interaction: {
      ...ex.interaction,
      config: getExerciseConfig(ex, phase),
    },
  }));

  return {
    dayNumber,
    phase,
    warmup,
    core: configured,
    cooldown,
    estimatedMinutes: calculateDuration(warmup, configured, cooldown),
  };
}

/**
 * Deterministic rotation: select N exercises starting from a rotating offset.
 */
function rotateAndSelect(
  exercises: Exercise[],
  dayNumber: number,
  count: number
): Exercise[] {
  if (exercises.length === 0) return [];
  const effectiveCount = Math.min(count, exercises.length);
  const startIndex = ((dayNumber - 1) * effectiveCount) % exercises.length;

  const result: Exercise[] = [];
  for (let i = 0; i < effectiveCount; i++) {
    const idx = (startIndex + i) % exercises.length;
    result.push(exercises[idx]);
  }
  return result;
}

/**
 * Estimate total session duration in minutes.
 */
function calculateDuration(
  warmup: Exercise[],
  core: Exercise[],
  cooldown: Exercise[]
): number {
  const allExercises = [...warmup, ...core, ...cooldown];
  let totalSeconds = 0;

  for (const ex of allExercises) {
    const config = ex.interaction.config;
    const sets = config.sets ?? 1;
    const reps = config.reps ?? 1;
    const holdSeconds = config.holdSeconds ?? 0;
    const restSeconds = config.restSeconds ?? 0;
    const cycles = config.cycles ?? 1;
    const inhale = config.inhaleSeconds ?? 0;
    const exhale = config.exhaleSeconds ?? 0;

    if (ex.interaction.type === 'breathing-guide') {
      totalSeconds += (inhale + exhale) * cycles;
    } else if (ex.interaction.type === 'timer') {
      totalSeconds += (holdSeconds + restSeconds) * reps * sets;
    } else if (ex.interaction.type === 'rep-counter') {
      // Estimate ~3 seconds per rep
      totalSeconds += 3 * reps * sets + restSeconds * sets;
    } else if (ex.interaction.type === 'game') {
      totalSeconds += 60; // Estimate 1 minute per game round
    } else {
      totalSeconds += 60; // Default 1 minute for static exercises
    }
  }

  return Math.max(1, Math.ceil(totalSeconds / 60));
}

/**
 * Calculate the current day number based on program start date.
 */
export function getDayNumber(programStartDate: string | null): number {
  if (!programStartDate) return 1;
  const start = new Date(programStartDate);
  const now = new Date();
  start.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.max(1, Math.floor((now.getTime() - start.getTime()) / 86400000) + 1);
}
