'use client';

import { motion } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import { getRecommendedPhase } from '@/lib/progression';
import { PHASES, PHASE_ORDER } from '@/config/phases';
import Button from '@/components/ui/Button';

export default function PhaseIndicator() {
  const ageMode = useAppStore((s) => s.ageMode);
  const currentPhase = useAppStore((s) => s.currentPhase);
  const programStartDate = useAppStore((s) => s.programStartDate);
  const advancePhase = useAppStore((s) => s.advancePhase);
  const { t } = useTranslation();
  const isKids = ageMode === 'kids';

  const recommendedPhase = getRecommendedPhase(programStartDate);
  const currentPhaseIdx = PHASE_ORDER.indexOf(currentPhase);
  const recommendedIdx = PHASE_ORDER.indexOf(recommendedPhase);
  const canAdvance = recommendedIdx > currentPhaseIdx;

  const phaseDef = PHASES[currentPhase];

  return (
    <div className="p-5 rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]">
      {/* Phase label */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-medium">
            {t('phase_indicator.current_phase')}
          </p>
          <p
            className={`font-bold text-[var(--color-text)] ${isKids ? 'text-xl' : 'text-lg'}`}
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {phaseDef.name}
          </p>
        </div>
        {phaseDef.durationWeeks > 0 && (
          <span className="text-sm text-[var(--color-text-secondary)]">
            {t('phase_indicator.weeks', { count: phaseDef.durationWeeks })}
          </span>
        )}
      </div>

      {/* Phase description */}
      <p className={`text-[var(--color-text-secondary)] mb-4 ${isKids ? 'text-base' : 'text-sm'}`}>
        {phaseDef.description}
      </p>

      {/* Phase progress dots */}
      <div className="flex items-center gap-2 mb-4">
        {PHASE_ORDER.map((phase, i) => {
          const isActive = i === currentPhaseIdx;
          const isComplete = i < currentPhaseIdx;
          return (
            <div key={phase} className="flex items-center gap-2">
              <motion.div
                className={`flex items-center justify-center rounded-full transition-colors ${
                  isActive
                    ? 'w-10 h-10 bg-[var(--color-primary)] text-white'
                    : isComplete
                    ? 'w-8 h-8 bg-[var(--color-primary)]/20 text-[var(--color-primary)]'
                    : 'w-8 h-8 bg-[var(--color-border)] text-[var(--color-text-muted)]'
                }`}
                animate={isActive ? { scale: [1, 1.05, 1] } : undefined}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {isComplete ? (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M3 7L6 10L11 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                ) : (
                  <span className="text-xs font-bold">{i + 1}</span>
                )}
              </motion.div>
              {i < PHASE_ORDER.length - 1 && (
                <div
                  className={`w-8 h-0.5 ${
                    i < currentPhaseIdx ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Phase labels */}
      <div className="flex justify-between text-xs text-[var(--color-text-muted)] mb-4">
        {PHASE_ORDER.map((phase) => (
          <span key={phase} className="capitalize">{phase}</span>
        ))}
      </div>

      {/* Phase config summary */}
      <div className="flex gap-3 flex-wrap mb-4">
        <ConfigBadge label={t('phase_config.hold')} value={`${phaseDef.defaultConfig.holdSeconds}s`} />
        <ConfigBadge label={t('phase_config.reps')} value={`${phaseDef.defaultConfig.reps}`} />
        <ConfigBadge label={t('phase_config.sets')} value={`${phaseDef.defaultConfig.sets}`} />
        <ConfigBadge label={t('phase_config.exercises_per_day')} value={`${phaseDef.exercisesPerDay}`} />
      </div>

      {/* Advance button */}
      {canAdvance && (
        <div className="mt-4 p-3 rounded-[var(--radius-md)] bg-[var(--color-primary)]/5 border border-[var(--color-primary)]/20">
          <p className="text-sm text-[var(--color-text-secondary)] mb-3">
            {isKids
              ? t('phase_indicator.level_up_intro_kids')
              : t('phase_indicator.level_up_intro_teens', { phase: PHASES[PHASE_ORDER[currentPhaseIdx + 1]].name })}
          </p>
          <Button variant="outline" size="sm" onClick={advancePhase}>
            {isKids
              ? t('phase_indicator.level_up_kids', { phase: PHASES[PHASE_ORDER[currentPhaseIdx + 1]].name })
              : t('phase_indicator.level_up_teens', { phase: PHASES[PHASE_ORDER[currentPhaseIdx + 1]].name })}
          </Button>
        </div>
      )}
    </div>
  );
}

function ConfigBadge({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--color-surface)] text-xs">
      <span className="text-[var(--color-text-muted)]">{label}:</span>
      <span className="font-semibold text-[var(--color-text)]">{value}</span>
    </span>
  );
}
