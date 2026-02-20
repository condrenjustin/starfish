'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AppState, AgeMode, Condition, Language, Phase } from '@/lib/types';
import { calculateStreak } from '@/lib/gamification';
import { PHASE_ORDER } from '@/config/phases';

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // User preferences
      ageMode: null,
      language: 'en' as Language,
      selectedConditions: [],
      currentPhase: 'foundation' as Phase,
      programStartDate: null,

      // Session tracking
      completedSessions: [],
      currentStreak: 0,
      longestStreak: 0,

      // Badges
      earnedBadges: [],

      // Actions
      setAgeMode: (mode: AgeMode) => {
        set({ ageMode: mode });
        // Apply theme to document
        if (typeof document !== 'undefined') {
          document.documentElement.setAttribute('data-theme', mode);
        }
      },

      setLanguage: (lang: Language) => {
        set({ language: lang });
      },

      selectConditions: (conditions: Condition[]) => {
        set({
          selectedConditions: conditions,
          programStartDate: get().programStartDate || new Date().toISOString().split('T')[0],
        });
      },

      completeSession: (date: string) => {
        const state = get();
        const completedSessions = [...state.completedSessions];

        // Only add if not already completed today
        if (!completedSessions.includes(date)) {
          completedSessions.push(date);
        }

        const currentStreak = calculateStreak(completedSessions);
        const longestStreak = Math.max(currentStreak, state.longestStreak);

        set({
          completedSessions,
          currentStreak,
          longestStreak,
        });
      },

      advancePhase: () => {
        const state = get();
        const currentIdx = PHASE_ORDER.indexOf(state.currentPhase);
        if (currentIdx < PHASE_ORDER.length - 1) {
          set({ currentPhase: PHASE_ORDER[currentIdx + 1] });
        }
      },

      earnBadge: (badgeId: string) => {
        const state = get();
        if (!state.earnedBadges.includes(badgeId)) {
          set({ earnedBadges: [...state.earnedBadges, badgeId] });
        }
      },

      earnBadges: (badgeIds: string[]) => {
        const state = get();
        const newBadges = badgeIds.filter((id) => !state.earnedBadges.includes(id));
        if (newBadges.length > 0) {
          set({ earnedBadges: [...state.earnedBadges, ...newBadges] });
        }
      },

      resetProgress: () => {
        set({
          selectedConditions: [],
          currentPhase: 'foundation',
          programStartDate: null,
          completedSessions: [],
          currentStreak: 0,
          longestStreak: 0,
          earnedBadges: [],
        });
      },
    }),
    {
      name: 'starfish-app-storage',
      // Only persist these fields
      merge: (persisted, current) => ({
        ...(current as AppState),
        ...(persisted as Partial<AppState>),
        language: (persisted as Partial<AppState>)?.language ?? 'en',
      }),
      partialize: (state) => ({
        ageMode: state.ageMode,
        language: state.language,
        selectedConditions: state.selectedConditions,
        currentPhase: state.currentPhase,
        programStartDate: state.programStartDate,
        completedSessions: state.completedSessions,
        currentStreak: state.currentStreak,
        longestStreak: state.longestStreak,
        earnedBadges: state.earnedBadges,
      }),
    }
  )
);
