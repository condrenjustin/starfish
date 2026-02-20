'use client';

import { motion } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import { useTranslation } from '@/hooks/useTranslation';
import { BADGES } from '@/config/badges';
import Container from '@/components/ui/Container';
import StarfishMascot from '@/components/ui/StarfishMascot';
import ProgressRing from '@/components/ui/ProgressRing';
import PrintableCalendar from '@/components/progress/PrintableCalendar';

const BADGE_ICONS: Record<string, string> = {
  footprint: '👣',
  shield: '🛡️',
  'building-block': '🧱',
  plant: '🌱',
  trophy: '🏆',
  lightning: '⚡',
  wind: '🌬️',
  crown: '👑',
};

export default function ProgressPage() {
  const ageMode = useAppStore((s) => s.ageMode);
  const currentStreak = useAppStore((s) => s.currentStreak);
  const longestStreak = useAppStore((s) => s.longestStreak);
  const completedSessions = useAppStore((s) => s.completedSessions);
  const earnedBadges = useAppStore((s) => s.earnedBadges);
  const currentPhase = useAppStore((s) => s.currentPhase);
  const { t, locale } = useTranslation();
  const isKids = ageMode === 'kids';

  const phaseProgress =
    currentPhase === 'foundation'
      ? 0.33
      : currentPhase === 'building'
      ? 0.66
      : 1;

  return (
    <Container size="md" className="py-6">
      <motion.h1
        className={`font-bold mb-6 text-[var(--color-text)] ${isKids ? 'text-2xl' : 'text-xl'}`}
        style={{ fontFamily: 'var(--font-heading)' }}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {t(`progress.title_${ageMode}`)}
      </motion.h1>

      {/* Stats grid */}
      <motion.div
        className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <StatCard
          label={t(`progress.stat_streak_${ageMode}`)}
          value={currentStreak}
          suffix={t(`progress.stat_suffix_${ageMode}_streak`)}
          highlight
          isKids={isKids}
        />
        <StatCard
          label={t(`progress.stat_best_streak_${ageMode}`)}
          value={longestStreak}
          suffix={t(`progress.stat_suffix_${ageMode}_best`)}
          isKids={isKids}
        />
        <StatCard
          label={t(`progress.stat_sessions_${ageMode}`)}
          value={completedSessions.length}
          suffix={isKids ? t('progress.stat_suffix_kids_sessions') : ''}
          isKids={isKids}
        />
        <StatCard
          label={t(`progress.stat_badges_${ageMode}`)}
          value={earnedBadges.length}
          suffix={isKids ? t('progress.stat_suffix_kids_badges') : `/ ${BADGES.length}`}
          isKids={isKids}
        />
      </motion.div>

      {/* Phase progress */}
      <motion.div
        className="mb-8 p-6 rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center gap-6">
          <ProgressRing
            progress={phaseProgress}
            size={isKids ? 100 : 80}
            strokeWidth={isKids ? 8 : 6}
            color="var(--color-primary)"
          >
            <span className={`font-bold text-[var(--color-primary)] ${isKids ? 'text-xl' : 'text-lg'}`}>
              {Math.round(phaseProgress * 100)}%
            </span>
          </ProgressRing>
          <div>
            <h2
              className={`font-bold text-[var(--color-text)] ${isKids ? 'text-xl' : 'text-lg'}`}
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {t(`progress.journey_heading_${ageMode}`)}
            </h2>
            <p className="text-[var(--color-text-secondary)] mt-1 capitalize">
              {t('progress.phase_label')} {currentPhase}
            </p>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              {currentPhase === 'foundation'
                ? t('progress.foundation_desc')
                : currentPhase === 'building'
                ? t('progress.building_desc')
                : t('progress.maintenance_desc')}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Badges */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2
          className={`font-bold mb-4 text-[var(--color-text)] ${isKids ? 'text-xl' : 'text-lg'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {t(`progress.badges_heading_${ageMode}`)}
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {BADGES.map((badge) => {
            const isEarned = earnedBadges.includes(badge.id);
            return (
              <motion.div
                key={badge.id}
                className={`p-4 rounded-[var(--radius-md)] border text-center transition-colors ${
                  isEarned
                    ? 'bg-[var(--color-surface-elevated)] border-[var(--color-primary)]/30 shadow-sm'
                    : 'bg-[var(--color-surface)] border-[var(--color-border)] opacity-50'
                }`}
                whileHover={isEarned ? { scale: 1.05 } : undefined}
              >
                <span className={`text-3xl block mb-2 ${!isEarned ? 'grayscale' : ''}`}>
                  {BADGE_ICONS[badge.iconType] || '🏅'}
                </span>
                <p className={`font-semibold text-sm ${isEarned ? 'text-[var(--color-text)]' : 'text-[var(--color-text-muted)]'}`}>
                  {badge.name}
                </p>
                <p className="text-xs text-[var(--color-text-muted)] mt-1">
                  {badge.description}
                </p>
                {!isEarned && (
                  <span className="inline-block mt-2 text-xs text-[var(--color-text-muted)]">
                    {t('progress.badges_locked')}
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Session history */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2
          className={`font-bold mb-4 text-[var(--color-text)] ${isKids ? 'text-xl' : 'text-lg'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {t(`progress.activity_heading_${ageMode}`)}
        </h2>

        {completedSessions.length === 0 ? (
          <div className="p-8 rounded-[var(--radius-lg)] bg-[var(--color-surface)] text-center">
            {isKids && <StarfishMascot size={80} expression="encouraging" />}
            <p className="text-[var(--color-text-secondary)] mt-3">
              {t(`progress.activity_empty_${ageMode}`)}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {[...completedSessions]
              .sort((a, b) => b.localeCompare(a))
              .slice(0, 10)
              .map((date) => {
                const d = new Date(date + 'T12:00:00');
                return (
                  <div
                    key={date}
                    className="flex items-center gap-3 p-3 rounded-[var(--radius-md)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]"
                  >
                    <span className="text-[var(--color-success)]">✓</span>
                    <span className="text-sm text-[var(--color-text)]">
                      {d.toLocaleDateString(locale, {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </motion.div>

      {/* Printable calendar */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h2
          className={`font-bold mb-4 text-[var(--color-text)] ${isKids ? 'text-xl' : 'text-lg'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {t(`progress.calendar_heading_${ageMode}`)}
        </h2>

        <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]">
          <PrintableCalendar />
        </div>
      </motion.div>
    </Container>
  );
}

function StatCard({
  label,
  value,
  suffix,
  highlight,
  isKids,
}: {
  label: string;
  value: number;
  suffix?: string;
  highlight?: boolean;
  isKids: boolean;
}) {
  return (
    <div
      className={`p-4 rounded-[var(--radius-md)] text-center border ${
        highlight
          ? 'bg-[var(--color-primary)]/5 border-[var(--color-primary)]/20'
          : 'bg-[var(--color-surface-elevated)] border-[var(--color-border)]'
      }`}
    >
      <p className={`font-bold ${highlight ? 'text-[var(--color-primary)]' : 'text-[var(--color-text)]'} ${isKids ? 'text-3xl' : 'text-2xl'}`}>
        {value}
      </p>
      {suffix && (
        <p className="text-sm text-[var(--color-text-muted)]">{suffix}</p>
      )}
      <p className="text-xs text-[var(--color-text-muted)] mt-1">{label}</p>
    </div>
  );
}
