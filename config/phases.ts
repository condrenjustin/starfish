import { Phase } from '@/lib/types';

export interface PhaseDefinition {
  id: Phase;
  name: string;
  description: string;
  durationWeeks: number;
  exercisesPerDay: number;
  defaultConfig: {
    holdSeconds: number;
    restSeconds: number;
    sets: number;
    reps: number;
  };
}

export const PHASES: Record<Phase, PhaseDefinition> = {
  foundation: {
    id: 'foundation',
    name: 'Foundation',
    description: 'Learn the exercises and build awareness',
    durationWeeks: 2,
    exercisesPerDay: 3,
    defaultConfig: {
      holdSeconds: 5,
      restSeconds: 5,
      sets: 1,
      reps: 5,
    },
  },
  building: {
    id: 'building',
    name: 'Building',
    description: 'Increase intensity and variety',
    durationWeeks: 3,
    exercisesPerDay: 4,
    defaultConfig: {
      holdSeconds: 10,
      restSeconds: 5,
      sets: 2,
      reps: 8,
    },
  },
  maintenance: {
    id: 'maintenance',
    name: 'Maintenance',
    description: 'Sustain gains with the full program',
    durationWeeks: -1, // Ongoing
    exercisesPerDay: 5,
    defaultConfig: {
      holdSeconds: 15,
      restSeconds: 5,
      sets: 3,
      reps: 10,
    },
  },
};

export const PHASE_ORDER: Phase[] = ['foundation', 'building', 'maintenance'];

export function getNextPhase(current: Phase): Phase | null {
  const idx = PHASE_ORDER.indexOf(current);
  if (idx < PHASE_ORDER.length - 1) {
    return PHASE_ORDER[idx + 1];
  }
  return null;
}
