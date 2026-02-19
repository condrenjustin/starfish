'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import StarfishMascot from '@/components/ui/StarfishMascot';
import Button from '@/components/ui/Button';
import Container from '@/components/ui/Container';
import PathwaySelector from '@/components/program/PathwaySelector';
import { useAppStore } from '@/stores/useAppStore';
import { AgeMode } from '@/lib/types';

type OnboardingStep = 'welcome' | 'age-select' | 'pathway' | 'ready';

export default function LandingPage() {
  const router = useRouter();
  const ageMode = useAppStore((s) => s.ageMode);
  const setAgeMode = useAppStore((s) => s.setAgeMode);
  const selectedConditions = useAppStore((s) => s.selectedConditions);
  const [step, setStep] = useState<OnboardingStep>('welcome');
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  // Returning user — skip to program
  const isReturningUser = ageMode && selectedConditions.length > 0;

  const handleModeSelect = (mode: AgeMode) => {
    setAgeMode(mode);
    setStep('pathway');
  };

  const handlePathwayComplete = () => {
    setStep('ready');
  };

  const handleStart = () => {
    router.push('/program');
  };

  // Auto-advance from welcome to age-select
  useEffect(() => {
    if (step === 'welcome') {
      const timer = setTimeout(() => setStep('age-select'), 100);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const isKids = ageMode === 'kids';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Background gradient that shifts with theme */}
      <div
        className={`flex-1 flex flex-col items-center justify-center transition-colors duration-700 ${
          ageMode === 'kids'
            ? 'bg-gradient-to-b from-sky-50 via-orange-50 to-amber-50'
            : ageMode === 'teens'
            ? 'bg-gradient-to-b from-slate-50 via-purple-50 to-slate-50'
            : 'bg-gradient-to-b from-sky-50 via-orange-50 to-amber-50'
        }`}
      >
        <Container size="sm" className="py-8 md:py-12">
          <AnimatePresence mode="wait">
            {/* Step: Age Selection (combined with welcome) */}
            {step === 'age-select' && (
              <motion.div
                key="age-select"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="text-center"
              >
                {/* Hero mascot */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring' as const, stiffness: 200, damping: 12 }}
                  className="mb-6"
                >
                  <StarfishMascot size={140} expression="excited" />
                </motion.div>

                <motion.h1
                  className="text-5xl md:text-6xl font-extrabold text-orange-500 mb-3"
                  style={{ fontFamily: "'Nunito', sans-serif" }}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  Starfish
                </motion.h1>

                <motion.p
                  className="text-lg md:text-xl text-gray-600 mb-2"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  Pelvic floor exercises made easy
                </motion.p>

                <motion.p
                  className="text-base text-gray-500 mb-10 max-w-lg mx-auto"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                >
                  Free, guided exercises for kids and teens dealing with
                  incontinence, bedwetting, or constipation.
                  {' '}You&apos;re not alone — and we&apos;re here to help!
                </motion.p>

                {/* Age mode cards */}
                <motion.div
                  className="flex flex-col sm:flex-row gap-4 justify-center items-stretch"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                >
                  <motion.button
                    onClick={() => handleModeSelect('kids')}
                    className="flex-1 max-w-sm p-6 rounded-2xl bg-white border-2 border-sky-200 hover:border-sky-400 shadow-md hover:shadow-lg transition-all text-left group"
                    whileHover={{ scale: 1.03, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-3xl">🌊</span>
                      <StarfishMascot size={32} expression="happy" animate={false} />
                    </div>
                    <div className="text-lg font-bold text-sky-600 group-hover:text-sky-700">
                      I&apos;m a Parent
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      For kids ages 7–12, guided by a parent or caregiver
                    </div>
                    <div className="mt-3 text-xs text-sky-400 font-medium">
                      Fun, colorful, character-guided experience →
                    </div>
                  </motion.button>

                  <motion.button
                    onClick={() => handleModeSelect('teens')}
                    className="flex-1 max-w-sm p-6 rounded-2xl bg-white border-2 border-purple-200 hover:border-purple-400 shadow-md hover:shadow-lg transition-all text-left group"
                    whileHover={{ scale: 1.03, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-3xl">✨</span>
                    </div>
                    <div className="text-lg font-bold text-purple-600 group-hover:text-purple-700">
                      I&apos;m a Teen
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      For teens ages 13–16, self-directed
                    </div>
                    <div className="mt-3 text-xs text-purple-400 font-medium">
                      Clean, minimal, private experience →
                    </div>
                  </motion.button>
                </motion.div>

                {/* Returning user */}
                {isReturningUser && (
                  <motion.div
                    className="mt-8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <Button variant="ghost" onClick={() => router.push('/program')}>
                      Continue where you left off →
                    </Button>
                  </motion.div>
                )}

                {/* Trust row */}
                <motion.div
                  className="mt-12 flex flex-wrap gap-x-6 gap-y-2 justify-center text-sm text-gray-400"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  <span>✓ Free forever</span>
                  <span>✓ No sign-up needed</span>
                  <span>✓ Clinically informed</span>
                  <span>✓ Private &amp; safe</span>
                </motion.div>

                {/* Disclaimer toggle */}
                <motion.button
                  className="mt-6 text-xs text-gray-400 underline hover:text-gray-500"
                  onClick={() => setShowDisclaimer(!showDisclaimer)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  aria-expanded={showDisclaimer}
                  aria-controls="medical-disclaimer"
                >
                  Medical disclaimer
                </motion.button>

                <AnimatePresence>
                  {showDisclaimer && (
                    <motion.div
                      id="medical-disclaimer"
                      className="mt-3 p-4 rounded-xl bg-white/70 border border-gray-200 text-xs text-gray-500 max-w-md mx-auto"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      role="region"
                      aria-label="Medical disclaimer"
                    >
                      Starfish provides educational exercise guidance and is not a substitute for
                      medical advice. Consult your child&apos;s healthcare provider before beginning
                      any exercise program. If your child experiences pain during any exercise,
                      stop immediately and contact their provider.
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Step: Pathway Selection */}
            {step === 'pathway' && (
              <motion.div
                key="pathway"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
              >
                {/* Back button */}
                <button
                  onClick={() => {
                    setStep('age-select');
                  }}
                  className="mb-6 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text)] transition-colors"
                >
                  ← Back
                </button>

                <PathwaySelector onComplete={handlePathwayComplete} />
              </motion.div>
            )}

            {/* Step: Ready to go */}
            {step === 'ready' && (
              <motion.div
                key="ready"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="text-center"
              >
                {isKids ? (
                  <>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring' as const, stiffness: 200, damping: 10 }}
                    >
                      <StarfishMascot size={160} expression="excited" />
                    </motion.div>

                    <motion.h2
                      className="text-3xl font-extrabold text-[var(--color-secondary)] mt-4 mb-3"
                      style={{ fontFamily: 'var(--font-heading)' }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      You&apos;re all set!
                    </motion.h2>

                    <motion.p
                      className="text-lg text-[var(--color-text-secondary)] mb-2"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      Your exercise program is ready.
                    </motion.p>

                    <motion.p
                      className="text-[var(--color-text-muted)] mb-8"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.35 }}
                    >
                      Just 10–15 minutes a day can make a big difference!
                    </motion.p>

                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <Button size="lg" onClick={handleStart}>
                        Let&apos;s get started! 🌟
                      </Button>
                    </motion.div>
                  </>
                ) : (
                  <>
                    <motion.div
                      className="w-20 h-20 mx-auto mb-6 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring' as const, stiffness: 200, damping: 12 }}
                    >
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                    </motion.div>

                    <motion.h2
                      className="text-2xl font-bold text-[var(--color-text)] mb-3"
                      style={{ fontFamily: 'var(--font-heading)' }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      Your program is ready
                    </motion.h2>

                    <motion.p
                      className="text-[var(--color-text-secondary)] mb-8 max-w-sm mx-auto"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      You&apos;ll start with Foundation phase exercises — about 10–15 minutes daily. Consistency matters more than intensity.
                    </motion.p>

                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <Button size="lg" onClick={handleStart}>
                        Get Started
                      </Button>
                    </motion.div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </Container>
      </div>
    </div>
  );
}
