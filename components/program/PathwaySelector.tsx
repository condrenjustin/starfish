'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import { Condition, AgeMode } from '@/lib/types';
import Button from '@/components/ui/Button';
import StarfishMascot from '@/components/ui/StarfishMascot';

interface PathwaySelectorProps {
  onComplete: () => void;
}

const CONDITION_IDS: { id: Condition; icon: string }[] = [
  { id: 'incontinence', icon: '💧' },
  { id: 'enuresis', icon: '🌙' },
  { id: 'constipation', icon: '🌿' },
];

export default function PathwaySelector({ onComplete }: PathwaySelectorProps) {
  const ageMode = useAppStore((s) => s.ageMode) as AgeMode;
  const selectConditions = useAppStore((s) => s.selectConditions);
  const { t } = useTranslation();
  const [selected, setSelected] = useState<Condition[]>([]);
  const isKids = ageMode === 'kids';

  const toggleCondition = (condition: Condition) => {
    setSelected((prev) =>
      prev.includes(condition)
        ? prev.filter((c) => c !== condition)
        : [...prev, condition]
    );
  };

  const handleContinue = () => {
    if (selected.length === 0) return;
    selectConditions(selected);
    onComplete();
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      {isKids && (
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring' as const, stiffness: 200, damping: 15 }}
        >
          <StarfishMascot size={100} expression="encouraging" />
        </motion.div>
      )}

      <motion.h2
        className={`text-center font-bold mb-2 text-[var(--color-text)] ${isKids ? 'text-2xl' : 'text-xl'}`}
        style={{ fontFamily: 'var(--font-heading)' }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {t(`pathway_selector.heading_${ageMode}`)}
      </motion.h2>

      <motion.p
        className="text-center text-[var(--color-text-secondary)] mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        {t(`pathway_selector.instruction_${ageMode}`)}
      </motion.p>

      <div className="space-y-3 mb-8" role="group" aria-label="Select your conditions">
        {CONDITION_IDS.map((condition, i) => {
          const isSelected = selected.includes(condition.id);
          const label = t(`pathway_selector.${condition.id}_${ageMode}`);
          const description = t(`pathway_selector.${condition.id}_desc_${ageMode}`);
          return (
            <motion.button
              key={condition.id}
              onClick={() => toggleCondition(condition.id)}
              className={`w-full p-5 text-left rounded-[var(--radius-lg)] border-2 transition-colors ${
                isSelected
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/5'
                  : 'border-[var(--color-border)] bg-[var(--color-surface-elevated)] hover:border-[var(--color-primary-light)]'
              } ${isKids ? 'min-h-[80px]' : 'min-h-[64px]'}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              whileTap={{ scale: 0.98 }}
              role="checkbox"
              aria-checked={isSelected}
              aria-label={label}
            >
              <div className="flex items-start gap-4">
                {/* Checkbox indicator */}
                <div
                  className={`flex-shrink-0 mt-0.5 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
                    isSelected
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)]'
                      : 'border-[var(--color-border)]'
                  }`}
                >
                  <AnimatePresence>
                    {isSelected && (
                      <motion.svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ type: 'spring' as const, stiffness: 400, damping: 15 }}
                      >
                        <path
                          d="M3 7L6 10L11 4"
                          stroke="white"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        />
                      </motion.svg>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={isKids ? 'text-2xl' : 'text-lg'} aria-hidden="true">
                      {condition.icon}
                    </span>
                    <span
                      className={`font-bold text-[var(--color-text)] ${isKids ? 'text-lg' : 'text-base'}`}
                    >
                      {label}
                    </span>
                  </div>
                  <p className={`text-[var(--color-text-secondary)] mt-1 ${isKids ? 'text-base' : 'text-sm'}`}>
                    {description}
                  </p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Continue button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: selected.length > 0 ? 1 : 0.4 }}
        transition={{ duration: 0.2 }}
      >
        <Button
          size="lg"
          fullWidth
          onClick={handleContinue}
          disabled={selected.length === 0}
        >
          {selected.length === 0
            ? t(`pathway_selector.continue_${ageMode}_none`)
            : t(`pathway_selector.continue_${ageMode}_selected`)}
        </Button>
      </motion.div>

      {/* Reassurance */}
      <motion.p
        className="text-center text-xs text-[var(--color-text-muted)] mt-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        {t(`pathway_selector.reassurance_${ageMode}`)}
      </motion.p>
    </div>
  );
}
