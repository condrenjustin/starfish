'use client';

import { useAppStore } from '@/stores/useAppStore';
import { AgeMode } from '@/lib/types';
import KidsKegelGame from './KidsKegelGame';
import TeenKegelGame from './TeenKegelGame';

export interface KegelGameProps {
  gameType: 'squeeze-release' | 'hold-challenge' | 'pattern-match';
  reps: number;
  sets: number;
  restSeconds: number;
  gameConfig: Record<string, unknown>;
  onComplete: (score: number, isPerfect: boolean) => void;
}

export default function KegelGame(props: KegelGameProps) {
  const ageMode = useAppStore((s) => s.ageMode) as AgeMode;

  if (ageMode === 'kids') {
    return <KidsKegelGame {...props} />;
  }

  return <TeenKegelGame {...props} />;
}
