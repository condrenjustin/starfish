import { Badge } from '@/lib/types';

export const BADGES: Badge[] = [
  {
    id: 'first-steps',
    name: 'First Steps',
    description: 'Complete your first session',
    iconType: 'footprint',
    trigger: { type: 'first-session' },
  },
  {
    id: 'week-warrior',
    name: 'Week Warrior',
    description: 'Achieve a 7-day streak',
    iconType: 'shield',
    trigger: { type: 'streak', days: 7 },
  },
  {
    id: 'foundation-complete',
    name: 'Foundation Complete',
    description: 'Finish Phase 1',
    iconType: 'building-block',
    trigger: { type: 'phase-complete', phase: 'foundation' },
  },
  {
    id: 'building-strong',
    name: 'Building Strong',
    description: 'Finish Phase 2',
    iconType: 'plant',
    trigger: { type: 'phase-complete', phase: 'building' },
  },
  {
    id: 'maintenance-mode',
    name: 'Maintenance Mode',
    description: 'Reach Phase 3',
    iconType: 'trophy',
    trigger: { type: 'phase-complete', phase: 'maintenance' },
  },
  {
    id: 'kegel-champion',
    name: 'Kegel Champion',
    description: 'Score perfect on the kegel game',
    iconType: 'lightning',
    trigger: { type: 'kegel-perfect' },
  },
  {
    id: 'breathing-master',
    name: 'Breathing Master',
    description: 'Complete 50 breathing exercises',
    iconType: 'wind',
    trigger: { type: 'breathing-count', count: 50 },
  },
  {
    id: 'consistency-crown',
    name: 'Consistency Crown',
    description: 'Achieve a 30-day streak',
    iconType: 'crown',
    trigger: { type: 'streak', days: 30 },
  },
];
