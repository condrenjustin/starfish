'use client';

import { motion } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import Container from '@/components/ui/Container';
import StarfishMascot from '@/components/ui/StarfishMascot';

const clinicalSources = [
  {
    name: 'American Academy of Pediatrics (AAP)',
    description: 'Clinical guidelines on pediatric incontinence, enuresis, and constipation management.',
    url: 'https://www.aap.org',
  },
  {
    name: 'National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)',
    description: 'Research on bladder and bowel conditions in children, including treatment approaches.',
    url: 'https://www.niddk.nih.gov',
  },
  {
    name: 'International Children\'s Continence Society (ICCS)',
    description: 'Evidence-based standards for pediatric continence care and terminology.',
    url: 'https://i-c-c-s.org',
  },
  {
    name: 'Journal of Pediatric Urology',
    description: 'Peer-reviewed research on pelvic floor rehabilitation in children and adolescents.',
  },
  {
    name: 'Cochrane Reviews — Pelvic Floor Muscle Training',
    description: 'Systematic reviews of evidence for pelvic floor exercise effectiveness.',
  },
];

const doctorSigns = [
  'Symptoms persist after 8 or more weeks of consistent exercise',
  'Your child experiences pain during exercises or bathroom visits',
  'You notice blood in urine or stool',
  'Symptoms suddenly get worse after improvement',
  'New symptoms develop (fever, back pain, unexplained weight loss)',
  'Your child becomes very distressed about their condition',
  'Daytime wetting starts suddenly in a previously dry child',
  'Bedwetting hasn\'t improved at all by age 7-8',
];

export default function AboutPage() {
  const ageMode = useAppStore((s) => s.ageMode);
  const isKids = ageMode === 'kids';

  return (
    <Container size="md" className="py-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1
          className={`font-bold mb-2 text-[var(--color-text)] ${isKids ? 'text-2xl' : 'text-xl'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {isKids ? 'About Starfish' : 'About'}
        </h1>
        <p className="text-[var(--color-text-secondary)] mb-8 text-sm">
          {isKids
            ? 'Learn about how Starfish helps kids get stronger!'
            : 'About the Starfish exercise guidance app.'}
        </p>
      </motion.div>

      {/* About section */}
      <motion.section
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        aria-labelledby="about-heading"
      >
        <div className="p-6 rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]">
          {isKids && (
            <div className="flex justify-center mb-4">
              <StarfishMascot size={80} expression="happy" />
            </div>
          )}
          <h2
            id="about-heading"
            className={`font-bold text-[var(--color-text)] mb-3 ${isKids ? 'text-xl text-center' : 'text-lg'}`}
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {isKids ? 'What is Starfish?' : 'What is Starfish?'}
          </h2>
          <div className="space-y-3">
            <p className={`text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
              {isKids
                ? 'Starfish is a free app that teaches you exercises to help your body get stronger. These exercises are the same ones that special doctors called physical therapists use to help kids!'
                : 'Starfish is a free, evidence-based web application that guides children and teens ages 7-16 through age-appropriate pelvic floor exercises. The program is based on techniques used in pediatric pelvic floor physical therapy.'}
            </p>
            <p className={`text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
              {isKids
                ? 'The exercises start easy and get a little harder as you get stronger. You can track your progress, earn badges, and even print a calendar to show how much you\'ve done!'
                : 'The app provides a structured, progressive exercise program across three phases — Foundation, Building, and Maintenance — with interactive timers, guided breathing, rep counters, and gamified kegel exercises. All data stays on your device; no accounts or personal information are collected.'}
            </p>
          </div>
        </div>
      </motion.section>

      {/* Important medical disclaimer */}
      <motion.section
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        aria-labelledby="disclaimer-heading"
      >
        <div className="p-6 rounded-[var(--radius-lg)] bg-[var(--color-warning)]/5 border border-[var(--color-warning)]/20">
          <h2
            id="disclaimer-heading"
            className={`font-bold text-[var(--color-text)] mb-3 ${isKids ? 'text-xl' : 'text-lg'}`}
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {isKids ? '⚕️ Important Health Note' : 'Medical Disclaimer'}
          </h2>
          <div className="space-y-3">
            <p className={`text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
              Starfish provides educational exercise guidance and is <strong className="text-[var(--color-text)]">not a substitute for medical advice</strong>.
              Consult your child&apos;s healthcare provider before beginning any exercise program.
            </p>
            <p className={`text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
              If your child experiences pain during any exercise, stop immediately and contact their healthcare provider.
              The exercises presented are general guidance and may not be appropriate for all conditions.
            </p>
          </div>
        </div>
      </motion.section>

      {/* When to see a doctor */}
      <motion.section
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        aria-labelledby="doctor-heading"
      >
        <h2
          id="doctor-heading"
          className={`font-bold text-[var(--color-text)] mb-4 ${isKids ? 'text-xl' : 'text-lg'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {isKids ? '🩺 When to See a Doctor' : 'When to Seek Medical Advice'}
        </h2>
        <div className="p-6 rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]">
          <p className={`text-[var(--color-text-secondary)] mb-4 ${isKids ? 'text-base' : 'text-sm'}`}>
            {isKids
              ? 'Talk to your doctor or a grown-up you trust if:'
              : 'Contact your child\'s healthcare provider if:'}
          </p>
          <ul className="space-y-2" role="list">
            {doctorSigns.map((sign, i) => (
              <li
                key={i}
                className={`flex gap-2 text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}
              >
                <span className="flex-shrink-0 text-[var(--color-warning)]" aria-hidden="true">•</span>
                <span>{sign}</span>
              </li>
            ))}
          </ul>
          <p className={`mt-4 text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
            {isKids
              ? 'A special doctor called a pelvic floor physical therapist can help you one-on-one. Ask your regular doctor about getting a referral!'
              : 'A pediatric pelvic floor physical therapist can provide personalized, hands-on assessment and treatment. Ask your pediatrician for a referral.'}
          </p>
        </div>
      </motion.section>

      {/* Clinical sources */}
      <motion.section
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        aria-labelledby="sources-heading"
      >
        <h2
          id="sources-heading"
          className={`font-bold text-[var(--color-text)] mb-4 ${isKids ? 'text-xl' : 'text-lg'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {isKids ? '📖 Where We Learn From' : 'Clinical Sources & References'}
        </h2>
        <div className="space-y-3">
          {clinicalSources.map((source, i) => (
            <div
              key={i}
              className="p-4 rounded-[var(--radius-md)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]"
            >
              <h3 className={`font-semibold text-[var(--color-text)] ${isKids ? 'text-base' : 'text-sm'}`}>
                {source.name}
              </h3>
              <p className="text-xs text-[var(--color-text-muted)] mt-1">
                {source.description}
              </p>
              {source.url && (
                <p className="text-xs text-[var(--color-primary)] mt-1">
                  {source.url}
                </p>
              )}
            </div>
          ))}
        </div>
      </motion.section>

      {/* Privacy */}
      <motion.section
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        aria-labelledby="privacy-heading"
      >
        <h2
          id="privacy-heading"
          className={`font-bold text-[var(--color-text)] mb-4 ${isKids ? 'text-xl' : 'text-lg'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {isKids ? '🔒 Your Privacy' : 'Privacy & Data'}
        </h2>
        <div className="p-6 rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)] border border-[var(--color-border)]">
          <ul className={`space-y-2 text-[var(--color-text-secondary)] ${isKids ? 'text-base' : 'text-sm'}`}>
            <li className="flex gap-2">
              <span className="flex-shrink-0 text-[var(--color-success)]" aria-hidden="true">✓</span>
              <span>{isKids ? 'We don\'t ask for your name or any personal info' : 'No accounts, registration, or personal information collected'}</span>
            </li>
            <li className="flex gap-2">
              <span className="flex-shrink-0 text-[var(--color-success)]" aria-hidden="true">✓</span>
              <span>{isKids ? 'Everything is saved only on your own device' : 'All data stored locally on your device via browser storage'}</span>
            </li>
            <li className="flex gap-2">
              <span className="flex-shrink-0 text-[var(--color-success)]" aria-hidden="true">✓</span>
              <span>{isKids ? 'We don\'t track what you do or share anything with anyone' : 'No analytics tracking, no data sharing with third parties'}</span>
            </li>
            <li className="flex gap-2">
              <span className="flex-shrink-0 text-[var(--color-success)]" aria-hidden="true">✓</span>
              <span>{isKids ? 'Starfish is free — there are no ads' : 'Free to use with no advertisements'}</span>
            </li>
          </ul>
        </div>
      </motion.section>
    </Container>
  );
}
