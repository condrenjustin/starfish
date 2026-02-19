'use client';

import { motion } from 'framer-motion';
import { Exercise, AgeMode } from '@/lib/types';
import Card from '@/components/ui/Card';

interface ExerciseCardProps {
  exercise: Exercise;
  ageMode: AgeMode;
  onClick: () => void;
  index?: number;
}

const INTERACTION_LABELS: Record<string, { icon: string; label: string }> = {
  timer: { icon: '⏱️', label: 'Timer' },
  'rep-counter': { icon: '🔢', label: 'Reps' },
  'breathing-guide': { icon: '🌬️', label: 'Breathing' },
  game: { icon: '🎮', label: 'Game' },
  static: { icon: '📖', label: 'Guide' },
};

const CONDITION_COLORS: Record<string, string> = {
  incontinence: 'bg-blue-100 text-blue-700',
  enuresis: 'bg-indigo-100 text-indigo-700',
  constipation: 'bg-green-100 text-green-700',
};

export default function ExerciseCard({ exercise, ageMode, onClick, index = 0 }: ExerciseCardProps) {
  const isKids = ageMode === 'kids';
  const interaction = INTERACTION_LABELS[exercise.interaction.type] || { icon: '💪', label: 'Exercise' };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
    >
      <Card onClick={onClick} hoverable padding={isKids ? 'md' : 'sm'}>
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div
            className={`flex-shrink-0 rounded-[var(--radius-md)] bg-[var(--color-primary)]/10 flex items-center justify-center ${
              isKids ? 'w-14 h-14 text-2xl' : 'w-11 h-11 text-lg'
            }`}
          >
            {interaction.icon}
          </div>

          <div className="flex-1 min-w-0">
            {/* Title */}
            <h3
              className={`font-bold text-[var(--color-text)] ${isKids ? 'text-lg' : 'text-base'}`}
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {exercise.name}
            </h3>

            {/* Description */}
            <p className={`text-[var(--color-text-secondary)] mt-1 line-clamp-2 ${isKids ? 'text-base' : 'text-sm'}`}>
              {exercise.description}
            </p>

            {/* Tags */}
            <div className="flex gap-1.5 mt-3 flex-wrap">
              {/* Interaction type */}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-[var(--color-surface)] text-[var(--color-text-secondary)]">
                {interaction.icon} {interaction.label}
              </span>

              {/* Difficulty */}
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-[var(--color-surface)] text-[var(--color-text-secondary)] capitalize">
                {exercise.difficulty}
              </span>

              {/* Conditions (teens only — kids don't need this complexity) */}
              {!isKids &&
                exercise.conditions.map((condition) => (
                  <span
                    key={condition}
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                      CONDITION_COLORS[condition] || 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {condition}
                  </span>
                ))}
            </div>
          </div>

          {/* Chevron */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            className="flex-shrink-0 mt-1 text-[var(--color-text-muted)]"
          >
            <path
              d="M7.5 5L12.5 10L7.5 15"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </Card>
    </motion.div>
  );
}
