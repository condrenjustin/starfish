# Starfish — Pelvic Floor Therapy for Kids
## Technical Specification & Architecture Document

**Version:** 1.0
**Date:** February 18, 2026
**Authors:** Justin & Marlie (clinical content), Claude (architecture)
**Purpose:** Hand-off document for implementation via Claude Code
**Mascot:** A friendly starfish character (used in kids mode as exercise guide and throughout branding)

---

## 1. Problem Statement

Pelvic floor physical therapy for pediatric patients is scarce and expensive. Many insurance companies do not cover costs, and the adult-oriented PT approaches (internal manipulation, advanced exercises) are inappropriate for children. There is no widely available, kid-friendly digital resource that guides children and families through age-appropriate pelvic floor exercises at home.

**Starfish** is a free, accessible web application that provides guided, age-appropriate pelvic floor exercise programs for children ages 7–16 dealing with:

- **Chronic urinary incontinence**
- **Chronic nocturnal enuresis** (bedwetting)
- **Chronic constipation**

---

## 2. User Personas

### 2.1 — Parent/Caregiver (Primary user for ages 7–12)
- Searching for help after a diagnosis or ongoing struggle
- May or may not have a referral from a provider
- Needs clear, trustworthy, medically-grounded guidance
- Wants something their child can actually engage with
- Likely accessing on an iPad or laptop at home

### 2.2 — Child (Ages 7–12, guided by parent)
- Limited reading ability, short attention span
- Motivated by fun, color, characters, rewards
- Needs simple language and visual demonstrations
- Should feel safe and not embarrassed

### 2.3 — Teen (Ages 13–16, independent user)
- Self-conscious about their condition
- Wants a mature, non-babyish interface
- Capable of reading instructions and self-directing
- Motivated by progress tracking and feeling "normal"
- Needs privacy-respecting, stigma-free design

---

## 3. Core Design Principles

1. **Clinical accuracy first.** All content is authored or approved by Marlie. Sourced from .edu, hospital, and peer-reviewed materials.
2. **No shame, no stigma.** Language and design normalize these conditions. "Lots of kids deal with this" energy throughout.
3. **Zero data collection (MVP).** No accounts, no child PII, full COPPA compliance by avoidance.
4. **iPad-first responsive.** Designed for tablet use at home, scales to desktop and mobile.
5. **Progressive enhancement.** Architecture supports future features (accounts, provider portal, payments) without rewrite.

---

## 4. Information Architecture

```
Starfish Home
├── Welcome / Landing Page
│   ├── "I'm a Parent" → Age selector (7–12)
│   └── "I'm a Teen" → Age selector (13–16)
│
├── Pathway Selection (after age mode is set)
│   ├── "I deal with daytime accidents" → Urinary Incontinence pathway
│   ├── "I deal with bedwetting" → Nocturnal Enuresis pathway
│   ├── "I deal with constipation" → Constipation pathway
│   └── "More than one of these" → Combined pathway
│
├── My Program (generated based on pathway selection)
│   ├── Program Overview (phases, timeline, what to expect)
│   ├── Today's Exercises (daily session view)
│   │   ├── Exercise Detail → Demo + Instructions + Timer/Game
│   │   └── Session Complete → Encouragement + Next session preview
│   └── Full Exercise Library (browse all exercises)
│
├── Learn (educational content)
│   ├── "What is the pelvic floor?" (age-appropriate explainer)
│   ├── "Why does this happen to me?" (condition explainers)
│   └── "Tips for parents" (parent-only guidance section)
│
└── About
    ├── Clinical sources & references
    ├── When to see a doctor
    └── About the creators
```

### Navigation Notes
- Age mode selection persists via `localStorage` — no server-side storage
- Pathway selection also stored in `localStorage` to remember program state
- A "Switch Mode" toggle is always accessible in the nav for switching between Kid/Teen views
- The entire app works without any selection, but the personalized program requires pathway choice

---

## 5. Exercise Content Model

### 5.1 — Exercise Catalog

Each exercise is a structured content object. Below is the initial catalog based on Marlie's clinical input:

| Exercise | Conditions | Description | Gamification? |
|---|---|---|---|
| **Belly Breathing** | All | Diaphragmatic breathing to relax pelvic floor | Breathing visual (expand/contract) |
| **ILU Massage** | Constipation | "I Love U" abdominal massage pattern | Guided tracing animation |
| **Dead Bugs** | All | Core stability exercise, supine | Rep counter |
| **Squatty Potty Positioning** | Constipation, Enuresis | Proper toilet posture education | Interactive posture guide |
| **Bridge Pose** | All | Glute bridge with pelvic floor engagement | Hold timer + rep counter |
| **Pelvic Tilts** | All | Supine pelvic tilting for awareness | Guided timing visual |
| **Kegels (Quick Flicks)** | Incontinence, Enuresis | Rapid contract-release cycles | **Gamified** — see §7 |
| **Kegels (Long Holds)** | Incontinence, Enuresis | Sustained contraction holds | **Gamified** — see §7 |
| **Happy Baby Pose** | All | Hip opener and pelvic floor stretch | Hold timer |
| **Child's Pose** | All | Relaxation and pelvic floor lengthening | Breathing visual overlay |

### 5.2 — Exercise Data Schema

```typescript
interface Exercise {
  id: string;                          // e.g., "belly-breathing"
  slug: string;                        // URL-friendly identifier
  name: string;                        // Display name
  description: string;                 // Short summary
  conditions: Condition[];             // Which pathways include this
  phases: Phase[];                     // Which progression phases include it
  difficulty: 'foundation' | 'building' | 'maintenance';

  // Content — varies by age mode
  instructions: {
    kids: InstructionSet;              // Simple language, character-guided
    teens: InstructionSet;             // Clear but mature language
  };

  // Media — supports multiple types, swappable over time
  media: {
    kids: MediaAsset[];
    teens: MediaAsset[];
  };

  // Interaction model
  interaction: ExerciseInteraction;

  // Clinical metadata
  clinical: {
    targetMuscles: string[];
    purpose: string;                   // Clinical rationale
    contraindications?: string[];      // When NOT to do this
    source: string;                    // Citation (hospital, .edu, study)
  };
}

type Condition = 'incontinence' | 'enuresis' | 'constipation';
type Phase = 'foundation' | 'building' | 'maintenance';

interface InstructionSet {
  overview: string;                    // What this exercise does
  steps: string[];                     // Step-by-step instructions
  tips: string[];                      // Helpful cues
  parentNotes?: string;                // For parent-guided (kids mode only)
}

interface MediaAsset {
  type: 'illustration' | 'animation' | 'video' | 'interactive';
  src: string;                         // Asset path or component reference
  alt: string;                         // Accessibility description
  thumbnail?: string;                  // Preview image
}

interface ExerciseInteraction {
  type: 'timer' | 'rep-counter' | 'breathing-guide' | 'game' | 'static';
  config: {
    // Timer-based
    holdSeconds?: number;
    restSeconds?: number;
    sets?: number;
    reps?: number;

    // Breathing-based
    inhaleSeconds?: number;
    exhaleSeconds?: number;
    cycles?: number;

    // Game-based (kegels)
    gameType?: 'squeeze-release' | 'hold-challenge' | 'pattern-match';
    gameConfig?: Record<string, unknown>; // Game-specific params
  };

  // Progression overrides per phase
  progressionOverrides?: {
    [key in Phase]?: Partial<ExerciseInteraction['config']>;
  };
}
```

### 5.3 — Content Authoring Approach

All exercise content will be stored as structured JSON/MDX files in the repository — no CMS or database needed for MVP. Marlie authors the clinical content in a simple format (Google Doc or spreadsheet), and it gets transformed into the data schema above.

**Directory structure for content:**
```
/content
  /exercises
    belly-breathing.json
    ilu-massage.json
    ...
  /conditions
    incontinence.json
    enuresis.json
    constipation.json
  /education
    what-is-pelvic-floor.mdx
    why-does-this-happen.mdx
    tips-for-parents.mdx
```

---

## 6. Pathway & Progression System

### 6.1 — Pathway Assignment

When a user selects their condition(s), the app generates a program by filtering the exercise catalog:

```
User selects: "Constipation"
→ Exercises where conditions includes 'constipation'
→ Ordered by phase and difficulty
→ Grouped into daily sessions
```

For combined pathways (multiple conditions), exercises are de-duplicated and merged, prioritizing exercises that address multiple conditions.

### 6.2 — Progression Phases

The program is divided into three phases. Each phase modifies exercise parameters (reps, hold times, variety):

| Phase | Duration | Focus | Example Changes |
|---|---|---|---|
| **Foundation** (Weeks 1–2) | 2 weeks | Learn the exercises, build awareness | 5-sec holds, 5 reps, 1 set, core exercises only |
| **Building** (Weeks 3–5) | 3 weeks | Increase intensity and variety | 10-sec holds, 8 reps, 2 sets, add harder exercises |
| **Maintenance** (Weeks 6–8+) | Ongoing | Sustain gains, full program | 15-sec holds, 10 reps, 2–3 sets, all exercises |

**How progression works technically:**

Each exercise has a base `interaction.config` and optional `progressionOverrides` per phase. The app reads the user's current phase (stored in `localStorage` with a start date) and applies the appropriate config:

```typescript
function getExerciseConfig(exercise: Exercise, currentPhase: Phase) {
  const base = exercise.interaction.config;
  const overrides = exercise.interaction.progressionOverrides?.[currentPhase];
  return { ...base, ...overrides };
}
```

Users self-select when to advance phases (with a recommendation based on elapsed time). No enforcement — this is a guidance tool, not a clinical program.

### 6.3 — Daily Session Structure

Each day's session is a curated subset of the user's pathway exercises:

```typescript
interface DailySession {
  dayNumber: number;
  phase: Phase;
  warmup: Exercise[];        // Always: belly breathing + child's pose
  core: Exercise[];          // Condition-specific exercises for the day
  cooldown: Exercise[];      // Always: happy baby + belly breathing
  estimatedMinutes: number;  // Typically 10–15 minutes
}
```

Sessions rotate through the exercise pool so it's not identical every day. The rotation algorithm is deterministic based on `dayNumber` so it's consistent without server state.

---

## 7. Gamification System

### 7.1 — Philosophy

Gamification is used **selectively** — only where it genuinely improves engagement and exercise quality. Not every exercise is gamified. The primary targets are kegel exercises, which are invisible, abstract, and boring for kids.

### 7.2 — Kegel Game: "Squeeze & Release"

**Concept:** A visual game where the child's squeeze (timed, on-screen prompts) controls an on-screen element.

**Kids Mode (ages 7–12):**
- The starfish mascot needs to "jump" over obstacles (ocean-themed: waves, coral, etc.)
- "Squeeze NOW!" makes the character jump (hold duration = jump height)
- "Release!" lets the character land
- Timed patterns create a rhythm game feel
- Stars awarded for timing accuracy

**Teen Mode (ages 13–16):**
- Clean, abstract visualization (e.g., a glowing orb that pulses with squeeze/release)
- Timing bar shows target hold vs. actual
- Score based on consistency and hitting target hold times
- Minimal, non-childish aesthetic

**Technical implementation:**

```typescript
interface KegelGame {
  mode: 'kids' | 'teens';
  level: number;                    // Increases with progression phase
  pattern: KegelPattern[];          // Sequence of actions
  scoring: {
    timingToleranceMs: number;      // How close to target counts as "good"
    perfectThreshold: number;       // Score threshold for "perfect" rating
  };
}

interface KegelPattern {
  action: 'squeeze' | 'release' | 'rest';
  durationMs: number;
  targetIntensity?: 'gentle' | 'strong'; // For quick flick vs. long hold
}
```

The game renders using HTML Canvas or a React-based animation system (Framer Motion). No external game engine needed.

### 7.3 — Breathing Guide: Interactive Visual

**Kids Mode:** The starfish mascot expands and contracts its arms. The child breathes along.
**Teen Mode:** A minimal expanding/contracting circle or wave visualization.

Both use a timed animation loop:
```typescript
interface BreathingGuide {
  inhaleMs: number;
  holdMs: number;
  exhaleMs: number;
  pauseMs: number;
  cycles: number;
  visual: 'starfish-expand' | 'circle-expand' | 'wave';
}
```

### 7.4 — Session Rewards (Non-Account Based)

Since there are no accounts, rewards are session-local with optional `localStorage` persistence:

- **Per-session:** Encouragement screen with stars (1–3) based on completion
- **Streak tracking:** `localStorage` stores dates of completed sessions. A simple streak counter ("You've done 5 days in a row!") displays on the home screen
- **Milestone badges:** Earned at completion milestones (first session, 7-day streak, phase completion). Stored in `localStorage`. Displayed on a simple "My Progress" page
- **Printable calendar:** Generate a printable PDF/image calendar where kids can physically check off days. Great for younger kids and parent involvement

---

## 8. UI/UX Design Specification

### 8.1 — Age Mode: Kids (7–12)

**Visual Identity:**
- Bright, warm ocean-inspired color palette (sandy golds, coral pinks, sea blues, seafoam greens)
- Rounded corners, large touch targets (minimum 48px, prefer 56px+)
- Friendly starfish mascot character that guides the experience
- Large type (minimum 18px body, 24px+ headings)
- Minimal text per screen — rely on visuals and audio cues where possible
- Illustrations over photographs

**Navigation:**
- Bottom tab bar (iPad-optimized): Home, My Exercises, Learn, Progress
- Large, icon-heavy buttons
- Breadcrumb-style back navigation
- No hamburger menus or hidden navigation

**Exercise View:**
- Full-screen exercise mode with large demo visual
- Step-by-step instructions revealed one at a time (not a wall of text)
- Audio option: "Read aloud" button that uses browser TTS for instructions
- Large, obvious "Next" / "Done" buttons
- Timer/counter is central and visually prominent with animations

**Tone of copy:**
- "Let's practice together!"
- "Great job! You're getting stronger!"
- "Lots of kids do these exercises. You're not alone."
- "Starfish are strong — and so are you!"

### 8.2 — Age Mode: Teens (13–16)

**Visual Identity:**
- Muted, modern palette (dark mode option, soft gradients, no cartoons)
- Clean typography (Inter or similar sans-serif)
- Minimal, app-like aesthetic (think Headspace or Calm for teens)
- No mascot — instead, clean iconography and abstract visuals
- Standard touch targets (44px minimum)

**Navigation:**
- Top nav bar or side rail on iPad, bottom tabs on mobile
- Text labels with subtle icons
- Standard web app patterns

**Exercise View:**
- Split view on iPad: demo on left, instructions on right
- All instructions visible (scrollable), with current step highlighted
- Clean timer/counter UI with progress ring
- Subtle animations, no cartoons

**Tone of copy:**
- "This exercise helps strengthen your pelvic floor."
- "Nice work. Consistency is what matters most."
- "This is more common than you'd think."

### 8.3 — Shared Components

These components are shared across modes but styled differently:

| Component | Purpose |
|---|---|
| `<ExerciseCard>` | Preview card in exercise list |
| `<ExercisePlayer>` | Full-screen exercise execution view |
| `<Timer>` | Countdown/hold timer with visual indicator |
| `<RepCounter>` | Tracks reps with tap-to-count |
| `<BreathingVisual>` | Animated breathing guide |
| `<KegelGame>` | Interactive kegel game |
| `<ProgressRing>` | Circular progress indicator |
| `<SessionComplete>` | End-of-session encouragement screen |
| `<PathwaySelector>` | Condition selection flow |
| `<PhaseIndicator>` | Shows current phase and progress |
| `<StreakCounter>` | Days in a row tracker |
| `<PrintableCalendar>` | Generates printable tracking sheet |

### 8.4 — Responsive Breakpoints

| Device | Breakpoint | Layout |
|---|---|---|
| iPad (primary target) | 768px–1024px | Optimized layout, split views |
| Desktop | 1024px+ | Centered content, max-width container |
| Mobile | <768px | Stacked, full-width |

---

## 9. Technical Architecture

### 9.1 — Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Framework** | Next.js 14+ (App Router) | SSR for SEO, API routes for future backend, React ecosystem |
| **Language** | TypeScript | Type safety for complex content models |
| **Styling** | Tailwind CSS | Rapid prototyping, design system friendly, responsive utilities |
| **Animation** | Framer Motion | Smooth, performant animations for exercises and games |
| **Canvas (games)** | HTML5 Canvas + React wrapper | Kegel game rendering |
| **Content** | JSON + MDX files | Structured exercise data + rich educational content |
| **State (client)** | Zustand | Lightweight state management for session, preferences, progress |
| **Storage (client)** | localStorage | Streak data, preferences, phase tracking — no server needed |
| **Hosting** | Vercel | Native Next.js hosting, edge CDN, free tier sufficient for MVP |
| **Asset Pipeline** | Next.js Image optimization | Responsive images, lazy loading |

### 9.2 — Project Structure

```
starfish/
├── app/
│   ├── layout.tsx                    # Root layout, theme provider, age mode context
│   ├── page.tsx                      # Landing page
│   ├── (app)/                        # App routes (after age mode selection)
│   │   ├── layout.tsx                # App shell with navigation
│   │   ├── program/
│   │   │   ├── page.tsx              # Program overview / today's session
│   │   │   └── [exerciseSlug]/
│   │   │       └── page.tsx          # Individual exercise player
│   │   ├── exercises/
│   │   │   └── page.tsx              # Full exercise library
│   │   ├── learn/
│   │   │   ├── page.tsx              # Educational content hub
│   │   │   └── [slug]/
│   │   │       └── page.tsx          # Individual article
│   │   └── progress/
│   │       └── page.tsx              # Streaks, badges, calendar
│   └── api/                          # API routes (future use)
│       └── placeholder.ts
│
├── components/
│   ├── ui/                           # Base UI components (buttons, cards, etc.)
│   ├── exercises/                    # Exercise-specific components
│   │   ├── ExercisePlayer.tsx
│   │   ├── Timer.tsx
│   │   ├── RepCounter.tsx
│   │   ├── BreathingVisual.tsx
│   │   └── KegelGame/
│   │       ├── KegelGame.tsx
│   │       ├── KidsKegelGame.tsx     # Character-based jump game
│   │       └── TeenKegelGame.tsx     # Abstract timing game
│   ├── program/                      # Program-related components
│   │   ├── PathwaySelector.tsx
│   │   ├── DailySession.tsx
│   │   ├── PhaseIndicator.tsx
│   │   └── SessionComplete.tsx
│   ├── progress/                     # Progress tracking components
│   │   ├── StreakCounter.tsx
│   │   ├── BadgeDisplay.tsx
│   │   └── PrintableCalendar.tsx
│   └── layout/                       # Navigation, headers, footers
│       ├── KidsNav.tsx
│       ├── TeenNav.tsx
│       └── AgeModeSwitcher.tsx
│
├── content/
│   ├── exercises/                    # Exercise JSON data files
│   ├── conditions/                   # Condition pathway definitions
│   └── education/                    # MDX educational articles
│
├── lib/
│   ├── exercises.ts                  # Exercise loading, filtering, program generation
│   ├── progression.ts               # Phase calculation, config merging
│   ├── session.ts                    # Daily session generation algorithm
│   ├── storage.ts                    # localStorage wrapper with type safety
│   ├── gamification.ts              # Streak, badge, scoring logic
│   └── types.ts                     # Shared TypeScript types
│
├── stores/
│   └── useAppStore.ts               # Zustand store (age mode, pathway, phase, streaks)
│
├── public/
│   ├── illustrations/               # Exercise illustrations (kids)
│   ├── icons/                        # Exercise icons (teens)
│   └── mascot/                       # Starfish mascot character assets
│
├── styles/
│   ├── globals.css                   # Tailwind base + custom properties
│   ├── kids-theme.css                # Kids color palette, typography
│   └── teens-theme.css               # Teens color palette, typography
│
└── config/
    ├── phases.ts                     # Phase definitions and timing
    ├── badges.ts                     # Badge/milestone definitions
    └── pathways.ts                   # Condition → exercise mapping
```

### 9.3 — State Architecture

```typescript
// Zustand store — persisted to localStorage
interface AppState {
  // User preferences (no PII)
  ageMode: 'kids' | 'teens' | null;
  selectedConditions: Condition[];
  currentPhase: Phase;
  programStartDate: string | null;       // ISO date string

  // Session tracking
  completedSessions: string[];           // Array of ISO date strings
  currentStreak: number;
  longestStreak: number;

  // Badges
  earnedBadges: string[];                // Badge IDs

  // Actions
  setAgeMode: (mode: 'kids' | 'teens') => void;
  selectConditions: (conditions: Condition[]) => void;
  completeSession: (date: string) => void;
  advancePhase: () => void;
  resetProgress: () => void;
}
```

### 9.4 — Key Algorithms

**Daily Session Generation (deterministic, no server):**

```typescript
function generateDailySession(
  dayNumber: number,
  pathway: Condition[],
  phase: Phase,
  exerciseCatalog: Exercise[]
): DailySession {
  // 1. Filter exercises by pathway conditions and current phase
  const available = exerciseCatalog.filter(ex =>
    ex.conditions.some(c => pathway.includes(c)) &&
    ex.phases.includes(phase)
  );

  // 2. Separate warmup/cooldown from core exercises
  const warmup = available.filter(ex => WARMUP_IDS.includes(ex.id));
  const cooldown = available.filter(ex => COOLDOWN_IDS.includes(ex.id));
  const core = available.filter(ex =>
    !WARMUP_IDS.includes(ex.id) && !COOLDOWN_IDS.includes(ex.id)
  );

  // 3. Rotate core exercises based on day number
  // Use modular arithmetic to cycle through exercises
  const exercisesPerDay = phase === 'foundation' ? 3 : phase === 'building' ? 4 : 5;
  const startIndex = (dayNumber - 1) * exercisesPerDay % core.length;
  const todayCore = rotateAndSelect(core, startIndex, exercisesPerDay);

  // 4. Apply phase-specific config overrides
  const configured = todayCore.map(ex => ({
    ...ex,
    interaction: {
      ...ex.interaction,
      config: getExerciseConfig(ex, phase),
    },
  }));

  return {
    dayNumber,
    phase,
    warmup,
    core: configured,
    cooldown,
    estimatedMinutes: calculateDuration(warmup, configured, cooldown),
  };
}
```

**Streak Calculation:**

```typescript
function calculateStreak(completedDates: string[]): number {
  if (completedDates.length === 0) return 0;

  const sorted = completedDates
    .map(d => new Date(d))
    .sort((a, b) => b.getTime() - a.getTime()); // Most recent first

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Check if most recent session was today or yesterday
  const mostRecent = new Date(sorted[0]);
  mostRecent.setHours(0, 0, 0, 0);
  const dayDiff = Math.floor((today.getTime() - mostRecent.getTime()) / 86400000);

  if (dayDiff > 1) return 0; // Streak broken

  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    prev.setHours(0, 0, 0, 0);
    curr.setHours(0, 0, 0, 0);
    const gap = Math.floor((prev.getTime() - curr.getTime()) / 86400000);
    if (gap === 1) streak++;
    else break;
  }

  return streak;
}
```

---

## 10. Accessibility & Compliance

### 10.1 — COPPA Compliance

The MVP achieves COPPA compliance by **not collecting any personal information from children:**

- No accounts or registration
- No names, emails, or identifiers
- All data stored client-side in `localStorage` only
- No analytics that track individual users (use privacy-respecting analytics like Plausible or none)
- No social features, chat, or user-generated content
- No third-party tracking scripts

**Future consideration:** If accounts or provider features are added later, a full COPPA compliance review will be required, including verifiable parental consent mechanisms.

### 10.2 — Accessibility (WCAG 2.1 AA)

- All interactive elements keyboard-navigable
- ARIA labels on all custom components (timers, games, counters)
- Color contrast ratios meet AA standards in both themes
- Screen reader support for exercise instructions
- Reduced motion mode: disables animations, shows static alternatives
- Text-to-speech option for kids mode (browser TTS API)
- Large touch targets (minimum 44px, 56px preferred for kids)

### 10.3 — Medical Disclaimer

A persistent, non-intrusive disclaimer appears in the footer and on initial load:

> "Starfish provides educational exercise guidance and is not a substitute for medical advice. Consult your child's healthcare provider before beginning any exercise program. If your child experiences pain during any exercise, stop immediately and contact their provider."

---

## 11. Content Pipeline

### 11.1 — Exercise Content Authoring Workflow

1. **Marlie** writes exercise content in a structured Google Sheet or document:
   - Exercise name, description, conditions, steps, tips, parent notes
   - Clinical sources and references
   - Notes on what the illustration/animation should show

2. **Content is converted** to JSON files matching the `Exercise` schema (can be manual for MVP, scripted later)

3. **Illustrations/animations** are created per exercise:
   - **MVP approach:** AI-generated illustrations (using a consistent style prompt) or sourced from open medical illustration libraries
   - **Future:** Custom illustrations from a hired illustrator for brand consistency

4. **Educational articles** are written as MDX files, supporting embedded components (diagrams, interactive elements)

### 11.2 — Recommended Illustration Sources (MVP)

- **AI generation:** Use a consistent prompt template to generate kid-friendly exercise illustrations. Maintain style consistency by using the same seed/style parameters.
- **Open source:** Check [Health Education Assets Library (HEAL)](https://healcentral.org/), Creative Commons medical illustrations
- **Custom simple SVGs:** For diagrams (e.g., pelvic floor anatomy simplified for kids)

---

## 12. Future Roadmap (Post-MVP)

These features are NOT in scope for MVP but the architecture explicitly supports them:

### Phase 2 — Accounts & Progress Sync
- Parent account creation (parental consent flow)
- Cloud-synced progress across devices
- Multiple child profiles under one parent account
- Email reminders and encouragement

### Phase 3 — Provider Portal
- Provider accounts (Marlie and other PAs/PTs)
- Assign specific programs to patients
- View patient adherence and progress dashboards
- Custom exercise modifications per patient
- HIPAA compliance layer (required for this phase)

### Phase 4 — Premium Features
- Video demonstrations (professionally filmed)
- Expanded exercise library
- Condition-specific deep-dive programs
- Printable parent guides
- Subscription model ($X/month) or one-time purchase

### Phase 5 — Native Apps
- iOS and Android apps (React Native or Expo, sharing component library)
- Haptic feedback for kegel timing
- Push notification reminders
- Offline mode

---

## 13. MVP Scope Summary

**In scope for MVP:**

- [x] Landing page with age mode selection
- [x] Pathway selection (3 conditions + combined)
- [x] 10 exercises with full content, instructions, and interaction models
- [x] Kids theme (7–12) with mascot and bright design
- [x] Teens theme (13–16) with clean, mature design
- [x] Daily session view with exercise player
- [x] Timer, rep counter, and breathing guide components
- [x] Kegel gamification (kids jump game + teen timing game)
- [x] 3-phase progression system (Foundation → Building → Maintenance)
- [x] Streak tracking and milestone badges (localStorage)
- [x] Printable exercise calendar
- [x] Educational content section (3 articles minimum)
- [x] Medical disclaimer and clinical sources page
- [x] Full WCAG 2.1 AA accessibility
- [x] Responsive design (iPad-first, desktop, mobile)
- [x] Deployed to Vercel

**Out of scope for MVP:**

- [ ] User accounts / login
- [ ] Server-side data storage
- [ ] Provider portal
- [ ] Payment / subscription
- [ ] Native mobile apps
- [ ] Video content
- [ ] Analytics beyond privacy-respecting page views

---

## 14. Implementation Notes for Claude Code

When implementing this spec, follow this sequence:

### Sprint 1: Foundation (Core infrastructure)
1. Initialize Next.js 14+ project with TypeScript and Tailwind
2. Set up project structure per §9.2
3. Implement theming system (kids/teens CSS custom properties + Tailwind config)
4. Build the Zustand store with localStorage persistence (§9.3)
5. Create the content loading system — read exercise JSON files, parse into typed objects
6. Build base UI components: Button, Card, Container (with age-mode variants)

### Sprint 2: Content & Navigation
7. Build landing page with age mode selection
8. Implement pathway selection flow
9. Create exercise data files for all 10 exercises (use placeholder descriptions, Marlie fills in clinical content later)
10. Build the exercise library view (grid of ExerciseCards)
11. Implement the daily session generation algorithm (§9.4)
12. Build the program overview page

### Sprint 3: Exercise Player
13. Build ExercisePlayer component (full-screen exercise view)
14. Implement Timer component with visual countdown
15. Implement RepCounter component
16. Implement BreathingVisual component (expand/contract animation)
17. Build session flow (warmup → core → cooldown → complete)
18. Build SessionComplete encouragement screen

### Sprint 4: Gamification
19. Build KidsKegelGame (Canvas-based character jump game)
20. Build TeenKegelGame (abstract timing visualization)
21. Implement streak tracking and calculation
22. Build badge system and milestone definitions
23. Build Progress page (streaks, badges, history)
24. Build PrintableCalendar component

### Sprint 5: Content & Polish
25. Build Learn section with MDX rendering
26. Write/integrate educational content (3 articles minimum)
27. Create About page with clinical sources
28. Add medical disclaimer
29. Accessibility audit and fixes
30. Responsive testing (iPad, desktop, mobile)
31. Deploy to Vercel

---

## Appendix A: Badge Definitions

| Badge | Trigger | Icon Concept |
|---|---|---|
| First Steps | Complete first session | Footprint |
| Week Warrior | 7-day streak | Shield with star |
| Foundation Complete | Finish Phase 1 | Building block |
| Building Strong | Finish Phase 2 | Growing plant |
| Maintenance Mode | Reach Phase 3 | Trophy |
| Kegel Champion | Score "perfect" on kegel game | Lightning bolt |
| Breathing Master | Complete 50 breathing exercises | Wind/cloud |
| Consistency King/Queen | 30-day streak | Crown |

## Appendix B: Clinical Sources (Starting List)

*To be expanded by Marlie:*

- American Academy of Pediatrics — guidelines on pediatric incontinence
- National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK) — bladder and bowel resources
- International Children's Continence Society (ICCS) — standardization documents
- Hospital-based PT programs (Boston Children's, Cincinnati Children's, etc.)
- Peer-reviewed: "Pelvic Floor Rehabilitation in Children" — relevant journal articles

## Appendix C: Glossary

| Term | Definition |
|---|---|
| **Pelvic floor** | The group of muscles at the base of the pelvis that support bladder, bowel, and other organs |
| **Kegel exercise** | Contraction and relaxation of the pelvic floor muscles |
| **ILU massage** | Abdominal massage following an "I-L-U" pattern to stimulate bowel movement |
| **Nocturnal enuresis** | Involuntary urination during sleep (bedwetting) |
| **Biofeedback** | In clinical context, using sensors to provide feedback on muscle activity. In Starfish, simulated via visual/timing cues |
| **Quick flicks** | Rapid pelvic floor contractions and releases |
