'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import { getAllExercises, getExercisesForPathway } from '@/lib/exercises';
import { Condition, AgeMode } from '@/lib/types';
import Container from '@/components/ui/Container';
import ExerciseCard from '@/components/exercises/ExerciseCard';

type FilterMode = 'all' | 'my-program' | Condition;

export default function ExercisesPage() {
  const router = useRouter();
  const ageMode = useAppStore((s) => s.ageMode) as AgeMode;
  const selectedConditions = useAppStore((s) => s.selectedConditions);
  const { t, language } = useTranslation();
  const [filter, setFilter] = useState<FilterMode>(
    selectedConditions.length > 0 ? 'my-program' : 'all'
  );
  const isKids = ageMode === 'kids';

  const filterOptions: { id: FilterMode; label: string }[] = [
    { id: 'my-program', label: t('exercises.filter_my_program') },
    { id: 'all', label: t('exercises.filter_all') },
    { id: 'incontinence', label: isKids ? t('exercises.filter_incontinence_kids') : t('exercises.filter_incontinence_teens') },
    { id: 'enuresis', label: isKids ? t('exercises.filter_enuresis_kids') : t('exercises.filter_enuresis_teens') },
    { id: 'constipation', label: t('exercises.filter_constipation') },
  ];

  const exercises = useMemo(() => {
    if (filter === 'all') {
      return getAllExercises(language);
    }
    if (filter === 'my-program') {
      return selectedConditions.length > 0
        ? getExercisesForPathway(selectedConditions, undefined, language)
        : getAllExercises(language);
    }
    // Individual condition filter
    return getExercisesForPathway([filter as Condition], undefined, language);
  }, [filter, selectedConditions, language]);

  return (
    <Container size="md" className="py-6">
      {/* Header */}
      <div className="mb-6">
        <h1
          className={`font-bold text-[var(--color-text)] ${isKids ? 'text-2xl' : 'text-xl'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {t(`exercises.title_${ageMode}`)}
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          {t('exercises.exercise_count', { count: exercises.length, plural: exercises.length !== 1 ? 's' : '' })}
        </p>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0">
        {filterOptions.map((option) => {
          const isActive = filter === option.id;
          // Only show "My Program" if conditions are selected
          if (option.id === 'my-program' && selectedConditions.length === 0) return null;

          return (
            <button
              key={option.id}
              onClick={() => setFilter(option.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-border)]'
              } ${isKids ? 'min-h-[44px]' : 'min-h-[36px]'}`}
              aria-pressed={isActive}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Exercise grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={filter}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-3"
        >
          {exercises.map((exercise, i) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              ageMode={ageMode}
              onClick={() => router.push(`/program/${exercise.slug}`)}
              index={i}
            />
          ))}
        </motion.div>
      </AnimatePresence>

      {exercises.length === 0 && (
        <div className="text-center py-12">
          <p className="text-[var(--color-text-muted)]">
            {t('exercises.no_exercises')}
          </p>
        </div>
      )}
    </Container>
  );
}
