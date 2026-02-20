// ============================================
// Core Types — from spec §5.2 and §9.3
// ============================================

export type Condition = 'incontinence' | 'enuresis' | 'constipation';
export type Phase = 'foundation' | 'building' | 'maintenance';
export type AgeMode = 'kids' | 'teens';
export type Language = 'en' | 'es' | 'yi';

// ============================================
// Exercise Data Model
// ============================================

export interface Exercise {
  id: string;
  slug: string;
  name: string;
  description: string;
  conditions: Condition[];
  phases: Phase[];
  difficulty: 'foundation' | 'building' | 'maintenance';

  instructions: {
    kids: InstructionSet;
    teens: InstructionSet;
  };

  media: {
    kids: MediaAsset[];
    teens: MediaAsset[];
  };

  interaction: ExerciseInteraction;

  clinical: {
    targetMuscles: string[];
    purpose: string;
    contraindications?: string[];
    source: string;
  };
}

export interface InstructionSet {
  overview: string;
  steps: string[];
  tips: string[];
  parentNotes?: string;
}

export interface MediaAsset {
  type: 'illustration' | 'animation' | 'video' | 'interactive';
  src: string;
  alt: string;
  thumbnail?: string;
}

export interface ExerciseInteraction {
  type: 'timer' | 'rep-counter' | 'breathing-guide' | 'game' | 'static';
  config: {
    holdSeconds?: number;
    restSeconds?: number;
    sets?: number;
    reps?: number;
    inhaleSeconds?: number;
    exhaleSeconds?: number;
    cycles?: number;
    gameType?: 'squeeze-release' | 'hold-challenge' | 'pattern-match';
    gameConfig?: Record<string, unknown>;
  };
  progressionOverrides?: {
    [key in Phase]?: Partial<ExerciseInteraction['config']>;
  };
}

// ============================================
// Session & Program
// ============================================

export interface DailySession {
  dayNumber: number;
  phase: Phase;
  warmup: Exercise[];
  core: Exercise[];
  cooldown: Exercise[];
  estimatedMinutes: number;
}

// ============================================
// Gamification
// ============================================

export interface KegelGame {
  mode: AgeMode;
  level: number;
  pattern: KegelPattern[];
  scoring: {
    timingToleranceMs: number;
    perfectThreshold: number;
  };
}

export interface KegelPattern {
  action: 'squeeze' | 'release' | 'rest';
  durationMs: number;
  targetIntensity?: 'gentle' | 'strong';
}

export interface BreathingGuide {
  inhaleMs: number;
  holdMs: number;
  exhaleMs: number;
  pauseMs: number;
  cycles: number;
  visual: 'starfish-expand' | 'circle-expand' | 'wave';
}

// ============================================
// Badge System
// ============================================

export interface Badge {
  id: string;
  name: string;
  description: string;
  iconType: string;
  trigger: BadgeTrigger;
}

export type BadgeTrigger =
  | { type: 'first-session' }
  | { type: 'streak'; days: number }
  | { type: 'phase-complete'; phase: Phase }
  | { type: 'kegel-perfect' }
  | { type: 'breathing-count'; count: number };

// ============================================
// Condition Pathway
// ============================================

export interface ConditionPathway {
  id: Condition;
  name: string;
  slug: string;
  description: {
    kids: string;
    teens: string;
  };
  exerciseIds: string[];
}

// ============================================
// App State (Zustand store shape)
// ============================================

export interface AppState {
  ageMode: AgeMode | null;
  language: Language;
  selectedConditions: Condition[];
  currentPhase: Phase;
  programStartDate: string | null;

  completedSessions: string[];
  currentStreak: number;
  longestStreak: number;

  earnedBadges: string[];

  setAgeMode: (mode: AgeMode) => void;
  setLanguage: (lang: Language) => void;
  selectConditions: (conditions: Condition[]) => void;
  completeSession: (date: string) => void;
  advancePhase: () => void;
  earnBadge: (badgeId: string) => void;
  earnBadges: (badgeIds: string[]) => void;
  resetProgress: () => void;
}
