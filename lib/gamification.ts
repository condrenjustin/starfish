import { BADGES } from '@/config/badges';
import { Badge, Phase } from '@/lib/types';

/**
 * Calculate current streak from completed session dates.
 * From spec §9.4 — Streak Calculation
 */
export function calculateStreak(completedDates: string[]): number {
  if (completedDates.length === 0) return 0;

  const sorted = completedDates
    .map((d) => new Date(d))
    .sort((a, b) => b.getTime() - a.getTime()); // Most recent first

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const mostRecent = new Date(sorted[0]);
  mostRecent.setHours(0, 0, 0, 0);
  const dayDiff = Math.floor(
    (today.getTime() - mostRecent.getTime()) / 86400000
  );

  if (dayDiff > 1) return 0; // Streak broken

  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    prev.setHours(0, 0, 0, 0);
    curr.setHours(0, 0, 0, 0);
    const gap = Math.floor(
      (prev.getTime() - curr.getTime()) / 86400000
    );
    if (gap === 1) streak++;
    else break;
  }

  return streak;
}

/**
 * Check which new badges have been earned based on current state.
 */
export function checkNewBadges(params: {
  completedSessions: string[];
  currentStreak: number;
  currentPhase: Phase;
  earnedBadges: string[];
  kegelPerfect?: boolean;
  breathingCount?: number;
}): Badge[] {
  const newBadges: Badge[] = [];

  for (const badge of BADGES) {
    if (params.earnedBadges.includes(badge.id)) continue;

    const trigger = badge.trigger;
    let earned = false;

    switch (trigger.type) {
      case 'first-session':
        earned = params.completedSessions.length >= 1;
        break;
      case 'streak':
        earned = params.currentStreak >= trigger.days;
        break;
      case 'phase-complete':
        // Phase is "complete" if user has advanced past it
        const phaseOrder = ['foundation', 'building', 'maintenance'];
        const currentIdx = phaseOrder.indexOf(params.currentPhase);
        const triggerIdx = phaseOrder.indexOf(trigger.phase);
        earned = currentIdx > triggerIdx;
        break;
      case 'kegel-perfect':
        earned = params.kegelPerfect === true;
        break;
      case 'breathing-count':
        earned = (params.breathingCount ?? 0) >= trigger.count;
        break;
    }

    if (earned) {
      newBadges.push(badge);
    }
  }

  return newBadges;
}
