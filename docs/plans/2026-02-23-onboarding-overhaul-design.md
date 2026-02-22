# Onboarding Overhaul & Lottie Mascot — Design Specification

**Version:** v1.0
**Date:** February 2026
**Status:** Approved for implementation
**Supersedes:** Original 6-screen onboarding flow (design doc sections 4.1, 6, 13)
**App:** Unplugged — Dopamine Detox Streak Tracker (iOS)

---

## Table of Contents

1. [Summary of Changes](#1-summary-of-changes)
2. [Vela Lottie Migration](#2-vela-lottie-migration)
3. [Onboarding Flow (15 Screens)](#3-onboarding-flow-15-screens)
4. [Paywall Strategy](#4-paywall-strategy)
5. [Data Model Changes](#5-data-model-changes)
6. [Analytics Events](#6-analytics-events)
7. [Technical Architecture](#7-technical-architecture)
8. [Science Copy Requirements](#8-science-copy-requirements)
9. [Design Rules](#9-design-rules)

---

## 1. Summary of Changes

### What changed and why

The original onboarding was 6 screens, <45 seconds, trust-first, with no paywall.
After previewing the app on device and researching conversion best practices, we found:

- **Paywall during onboarding** accounts for ~50% of trial starts in top apps (RevenueCat data)
- **Personalized onboarding** increases completion by 35% (UserGuiding)
- **Progress bars** boost completion from 74% to 83% (real A/B test)
- **Emotional priming** before paywall converts 28% better than feature lists
- **Hold-to-commit** patterns leverage the consistency principle (Cialdini)
- **Identity-based copy** outperforms rational feature lists for wellness apps

### Three workstreams

| Workstream | Scope |
|---|---|
| **W1: Lottie Vela** | Replace all PNG assets with Lottie animations. Transparent backgrounds, bounce/emotion states. |
| **W2: Onboarding Rewrite** | Replace 6-screen flow with 15-screen conversion-optimized flow. |
| **W3: RevenueCat + Paywall** | Integrate RevenueCat, paywall screen, dismiss recovery, pricing. |

### Design decisions that override the original spec

| Original Rule | New Rule | Rationale |
|---|---|---|
| No paywall during onboarding | Paywall at screen 12, after priming | 50% of trial starts happen during onboarding |
| 6 screens, <45 seconds | 15 screens, ~2-3 minutes | Longer flows with personalization convert 35% better |
| Trust-first, minimal data collection | Full priming survey (8 questions) | Emotional investment before paywall = higher conversion |
| PNG-first Vela assets | Lottie-first animations | Transparent backgrounds, real character animation, works in Expo Go |
| $4.99/month, $29.99/year, 7-day trial | $4.99/week, $7.99/month, $49.99/year, 3-day trial on yearly only | Decoy pricing with anchor effect |

### What stays the same

- Brand tone: calm, grounding, warm, respectful
- Local-first architecture (all data on device)
- Anonymous ID only (no signup, no login, no email)
- Core loop: pledge + check-in + streak
- Vela as the central mascot character
- Dark theme (#0f0f0f background)
- Existing post-onboarding screens (home, check-in, insights, settings)

---

## 2. Vela Lottie Migration

### Why Lottie

| Criterion | PNG (current) | Lottie (new) |
|---|---|---|
| Expo Go compatible | Yes | Yes (bundled in SDK 54) |
| Transparent background | Broken (visible rectangle) | Native transparency |
| Animation capability | Transform only (scale, opacity) | Full character animation (bounce, morph, sparkle) |
| Asset creation for solo dev | DALL-E → Figma | LottieFiles Creator AI, Lottielab, marketplace |
| State transitions | Hard crossfade | Smooth segment-based transitions |
| Bundle size | ~5.3 MB (14 PNGs) | ~1-2 MB (Lottie JSON/dotLottie) |

### Lottie asset creation approach

Use AI-powered tools to create Vela as a Lottie character:

1. **LottieFiles Creator** — browser-based, has "AI Prompt to Vector" feature
2. **Lottielab** — free browser-based animation editor with templates
3. **LottieFiles marketplace** — thousands of free flame animations as base

### Vela Lottie states

Each state is either a separate Lottie file or a frame range within a single file:

| State | Animation | Trigger |
|---|---|---|
| **idle** | Gentle flame flicker, slow breathing, subtle sway | Default resting state |
| **bounce-in** | Enters from center with excited bounce, settles | Welcome screen load |
| **attentive** | Leans forward slightly, eyes widen | During quiz questions |
| **react-dim** | Dims slightly, shrinks subtly | User selects high time-lost / severe impact |
| **lit** | Brightens, grows, warm glow pulse | After pledge taken |
| **celebrate** | Sparks, jump, bright flash | Commitment signed, milestone reached |
| **steady** | Confident posture, consistent warm glow, orbit spark | Day completed (checked yes) |
| **dim** | Shrinks, flame weakens, opacity drops | Day missed / checked no |
| **patient** | Neutral, calm, slightly smaller | Paywall dismiss recovery |

### Component API change

```typescript
// Before (PNG)
import { Image } from "expo-image";
// ...
<Image source={getVelaSource(state, milestone)} ... />

// After (Lottie)
import LottieView from "lottie-react-native";
// ...
<LottieView
  source={getVelaAnimation(state, milestone)}
  autoPlay
  loop={isLoopingState(state)}
  style={{ width: size, height: size * 1.5 }}
/>
```

### Vela component remains the single source

The `Vela.tsx` component API stays the same externally:

```typescript
type VelaProps = {
  state?: VelaState;
  milestone?: number;
  size?: number;
};
```

Internal implementation switches from expo-image + reanimated to lottie-react-native.
The reanimated breathing animation is removed (Lottie handles all animation internally).

### VelaState type expansion

```typescript
// Extended from original 4 states
type VelaState =
  | "idle"        // resting (looping)
  | "bounce-in"   // welcome entrance (one-shot)
  | "attentive"   // listening during quiz (looping)
  | "react-dim"   // reacting to pain point answers (one-shot → idle)
  | "lit"         // after pledge (looping)
  | "celebrate"   // commitment/milestone (one-shot → lit)
  | "steady"      // day completed (looping)
  | "dim"         // missed day (looping)
  | "patient";    // paywall dismiss (looping)
```

### PNG fallback

Keep existing PNGs as fallback for:
- Widget snapshots (WidgetKit cannot use Lottie)
- Share cards (static image generation)
- Loading states before Lottie files are ready

### Milestone variants

Milestone Lottie variants (30-day, 90-day) created as separate files with enhanced visual elements:
- 30-day: Vela with lantern cradle frame, warmer color palette
- 90-day: Vela with aura/halo detail, accent color (#5bb5a2) particles

---

## 3. Onboarding Flow (15 Screens)

### Global elements on every screen

- **Progress bar** at top — segmented, starts at ~10% (endowed progress effect)
  - Sections: "About You" (screens 1-5) → "Your Plan" (6-9) → "Get Started" (10-15)
  - Subtle fill animation on each advance
  - Hidden on paywall screen
- **Dark background** (#0f0f0f)
- **gestureEnabled: false** (no swipe-back during onboarding)
- **animation: "slide_from_right"** (consistent directional flow)

### Screen 1 — Welcome

**Purpose:** Emotional hook. First impression. Vela comes alive.

- Vela (Lottie) plays "bounce-in" animation — enters from center with excited bounce
- After bounce settles, transitions to "idle" (gentle flicker)
- Title: **"Ready to take back your attention?"**
- Subtitle: *"Thousands of people have already started. You're next."*
- Progress bar: ~10%
- CTA: "Let's go"
- **Data saved:** none
- **Analytics:** `onboarding_started`, `onboarding_step_viewed { step: "welcome" }`

### Screen 2 — Detox Targets

**Purpose:** Identify what they're detoxing from. First personalization. Low-effort taps.

- Title: **"What do you want to unplug from?"**
- Subtitle: *"Pick all that apply."*
- Large tappable cards (multi-select, min 1):
  - Social media (Instagram, TikTok, X)
  - Shorts / Reels (TikTok, YouTube Shorts, Instagram Reels)
  - Gaming
  - News / Doomscrolling
  - YouTube / Streaming
  - Dating apps
  - All screens in general
- Vela in "attentive" state (leaning forward, interested)
- Progress bar: ~18%
- CTA: "Next" (enabled after 1+ selection)
- **Data saved:** `detoxTargets: string[]`
- **Analytics:** `onboarding_step_viewed { step: "detox_targets" }`, `onboarding_detox_targets { targets: [...] }`

### Screen 3 — Time Lost

**Purpose:** Pain point awareness. Make them quantify the problem.

- Title: **"How much time do you lose to screens daily?"**
- Subtitle: *"Be honest — this is just for you."*
- Single-select cards:
  - "1-2 hours"
  - "2-4 hours"
  - "4-6 hours"
  - "6+ hours — it's bad"
- Vela subtly reacts: dims slightly on higher selections ("react-dim" state)
- Progress bar: ~28%
- CTA: "Next"
- **Data saved:** `dailyTimeLost: string`
- **Analytics:** `onboarding_step_viewed { step: "time_lost" }`, `onboarding_time_lost { hours: "..." }`

### Screen 4 — Life Impact

**Purpose:** Emotional priming. Force reflection on consequences. This is the core "priming" screen.

- Title: **"How does it affect your life?"**
- Subtitle: *"Select everything that resonates."*
- Multi-select cards (min 1):
  - "I can't focus on what matters"
  - "My sleep is terrible"
  - "I feel anxious or drained"
  - "My relationships suffer"
  - "I'm not reaching my potential"
  - "I waste time I can't get back"
- Progress bar: ~38%
- CTA: "Next"
- **Data saved:** `lifeImpacts: string[]`
- **Analytics:** `onboarding_step_viewed { step: "life_impact" }`, `onboarding_life_impacts { impacts: [...] }`

### Screen 5 — Prior Attempts

**Purpose:** Commitment escalation. If they've tried before, they need this more.

- Title: **"Have you tried to change before?"**
- Single-select cards:
  - "Yes, many times"
  - "Yes, once or twice"
  - "No, this is my first try"
- **Contextual micro-insight** based on answer:
  - "many times" → *"Most people try 3+ times before finding something that sticks. Unplugged is designed to be different."*
  - "once or twice" → *"Starting again takes courage. This time, you'll have Vela by your side."*
  - "first try" → *"You're ahead of most people. Starting is the hardest part."*
- Progress bar: ~48%
- CTA: "Next"
- **Data saved:** `priorAttempts: string`
- **Analytics:** `onboarding_step_viewed { step: "prior_attempts" }`, `onboarding_prior_attempts { answer: "..." }`

### Screen 6 — Your Why

**Purpose:** Core personalization. This feeds the daily loop, widget, and commitment screen.

- Title: **"What does success look like for you?"**
- Subtitle: *"This becomes your daily reminder."*
- Pre-set options (single-select):
  - "Better sleep"
  - "Deep focus"
  - "More time for what matters"
  - "Less anxiety"
  - "Be more present"
- Optional custom text input below (max 100 chars)
- Vela in "attentive" state
- Progress bar: ~58%
- CTA: "Next" (enabled after selection or text entry)
- **Data saved:** `whyPrimary: string`, `whyShort: string` (max 42 chars, widget-safe)
- **Analytics:** `onboarding_step_viewed { step: "why" }`, `onboarding_why_set { source: "preset" | "custom" }`

### Screen 7 — Your Name (Optional)

**Purpose:** Personalization for commitment screen, paywall, and daily greeting.

- Title: **"What should Vela call you?"**
- Subtitle: *"Stored on this device only. Never shared."*
- Text input (max 30 chars)
- Skip button: "Skip" (subtle, bottom)
- Progress bar: ~65%
- CTA: "Next"
- **Data saved:** `firstName?: string`
- **Analytics:** `onboarding_step_viewed { step: "name" }`, `onboarding_name_set { provided: boolean }`

### Screen 8 — Personalized Plan

**Purpose:** Value delivery. Use their data to show a tailored plan. This is the "aha moment."

- Title: **"[Name], here's your plan"** (or "Here's your plan" if no name)
- Three visual cards using their data:
  - Card 1: "Detoxing from: [formatted detoxTargets]"
  - Card 2: "Your why: [whyShort]"
  - Card 3: "Reclaim [dailyTimeLost] every day"
- Micro-stat: *"People who set a clear intention are 2.5x more likely to maintain their streak."*
- Vela in "lit" state (confident, warm glow)
- Progress bar: ~72%
- CTA: "Next"
- **Data saved:** none (pure value delivery)
- **Analytics:** `onboarding_step_viewed { step: "personal_plan" }`

### Screen 9 — Science Benefits

**Purpose:** Build trust through science, not social proof. Replaces testimonials (app is new).

- Title: **"The science is clear"**
- Three evidence cards with icons:
  - "Reducing screen time improves focus and attention span within the first week" (source: peer-reviewed)
  - "Digital detox reduces anxiety and improves sleep quality" (source: peer-reviewed)
  - "People who track habits daily are 42% more likely to sustain long-term change" (source: behavioral science)
- Subtle note at bottom: *"Based on peer-reviewed research"*
- Progress bar: ~80%
- CTA: "Next"
- **Data saved:** none
- **Analytics:** `onboarding_step_viewed { step: "science_benefits" }`
- **NOTE:** All claims must pass the existing science copy guardrails (section 16 of main design doc). Sources must be verified and documented.

### Screen 10 — Challenge Length

**Purpose:** Frame the streak as a challenge. Position right before commitment for maximum effect.

- Title: **"How long do you want to go?"**
- Subtitle: *"Pick a challenge length. Each day you keep your pledge, your streak grows."*
- Single-select cards:
  - "7 days — starter"
  - "14 days — committed"
  - "30 days — all in"
- Vela gets slightly brighter as they pick longer (animate glow)
- Progress bar: ~85%
- CTA: "Next"
- **Data saved:** `targetStreakDays: number`
- **Analytics:** `onboarding_step_viewed { step: "challenge_length" }`, `onboarding_challenge_set { days: number }`

### Screen 11 — Personal Commitment

**Purpose:** The conversion hook. Psychological commitment via physical interaction.

- Title: **"Make it official"**
- Commitment statement (personalized):
  - *"I, [Name], commit to [targetStreakDays] days of choosing presence over scrolling."*
  - (If no name: "I commit to [targetStreakDays] days of choosing presence over scrolling.")
- **Hold-to-commit interaction:**
  - Circular button in center
  - User presses and holds for 2-3 seconds
  - Ring fills around the button as they hold
  - On completion:
    - Vela plays "celebrate" animation (sparks, brightens, jumps)
    - Haptic feedback (Success type)
    - Statement visually "stamps" with a warm glow effect
    - Confetti or subtle particle effect
- Progress bar: ~90%
- CTA: auto-advances after celebration animation (1.5s delay)
- **Data saved:** `commitmentMade: true`, `commitmentText: string`
- **Analytics:** `onboarding_step_viewed { step: "commitment" }`, `onboarding_commitment_signed`

### Screen 12a — Paywall (Main)

**Purpose:** Convert to paid. Identity-based, not feature-based.

**Layout (top to bottom):**

1. **Hero:** Animated Vela (Lottie) in "lit" state (looping)
2. **Headline:** *"[Name], your plan is ready"* (or "Your plan is ready")
3. **3 identity-based benefit bullets:**
   - "Take back hours of your day"
   - "Build the focus habit that sticks"
   - "Become the person you described"
4. **Visual trial timeline:**
   - Today: "Start free" (green dot)
   - Day 2: "We'll remind you" (amber dot)
   - Day 3: "First charge" (muted dot)
5. **3 pricing cards:**
   - Weekly: **$4.99/week** (no trial, no highlight)
   - Monthly: **$7.99/month** (no trial, no highlight)
   - Yearly: **$49.99/year — just $4.17/mo** (highlighted, "Best value" badge, "3-day free trial" badge)
6. **Anchor line:** *"Less than a streaming subscription — for something that actually changes your life."*
7. **CTA:** "Start Free Trial" (when yearly selected) / "Subscribe" (when weekly/monthly selected)
8. **Subtle "Not now"** at very bottom (small text, muted color)

- Progress bar: **hidden** on paywall
- **Analytics:** `paywall_shown { trigger: "onboarding", placement: "screen_12" }`

### Screen 12b — Dismiss Recovery

**Purpose:** Soft recovery. No guilt, no discount. Show what free looks like.

**Triggered when:** User taps "Not now" on screen 12a.

- Vela in "patient" state (calm, slightly smaller, patient expression)
- Title: **"No pressure, [Name]."**
- Body: *"You can always start your free trial later. Here's what your first 3 days look like:"*
- Three timeline cards:
  - Day 1: "Light your flame and take your first pledge"
  - Day 2: "Check in with how you feel"
  - Day 3: "See your first streak milestone"
- Divider
- *"Everything above is free. Premium unlocks deeper insights, streak freezes, and custom pledges when you're ready."*
- **Two buttons:**
  - Primary: "Start Free Trial" (still available, accent color)
  - Secondary: "Continue for Free" (muted, closes paywall)
- **Analytics:** `paywall_dismissed { trigger: "onboarding" }`, if they tap trial: `paywall_recovery_converted`

### Screen 13 — First Pledge (Light Vela)

**Purpose:** The emotional peak. Day 1 begins. Same core experience as original first-pledge screen.

- Shows Day 1 pledge card with pledge text
- Vela starts in "idle" state
- Title: **"Light your flame"**
- Subtitle: *"Your first day starts now."*
- CTA: **"Light Vela"**
- On tap:
  - Vela transitions from "idle" → "lit" (Lottie animation)
  - Haptic feedback (Success type)
  - Calls `takePledge()` from streak machine
  - Updates `STREAK_STATE` in storage
  - Success message: *"Day 1 begins now."*
  - 1.5s delay → auto-advance
- Progress bar: ~95%
- **Data saved:** `StreakState` updated via `takePledge()`
- **Analytics:** `pledge_taken { day: 1, source: "onboarding" }`

### Screen 14 — Evening Ritual Setup

**Purpose:** Set check-in time. Notification permission with context. Moved after pledge for better framing.

- Title: **"When should Vela check in with you?"**
- **Pre-permission context:**
  - *"A gentle evening nudge helps you reflect on your day."*
  - *"People with reminders keep their streak 3x longer."*
- Time picker — 8 options in a 2x4 grid:
  - 7:00 PM, 8:00 PM (default highlighted), 9:00 PM, 10:00 PM
  - 11:00 PM, 12:00 AM, 1:00 AM, 2:00 AM
- **CTA:** "Enable Reminders"
  - On tap → custom pre-prompt explaining value → iOS system dialog
  - If granted → schedules daily reminders via `scheduleDailyReminders()`
  - If denied → shows card: *"No worries — you can enable this anytime in Settings."*
- **Skip:** "I'll check in manually" (subtle, bottom)
- Progress bar: ~98%
- **Data saved:** `reminderTimeSet: boolean`, reminder hour in user profile
- **Analytics:** `notification_permission_prompted`, `notification_permission_result { granted: boolean }`

### Screen 15 — You're Ready

**Purpose:** Celebration. Completion. Transition to main app.

- Vela plays "celebrate" animation (full celebration Lottie)
- Title: **"Your flame is lit"** (amber color, #e8a838)
- Subtitle: *"Your journey begins now. Come back tonight to check in."*
- Progress bar: **100%** (satisfying completion)
- CTA: **"Begin My Journey"** → navigates to `/(main)/home`
- **Data saved:** `onboardingCompleted: true` in both onboarding state and user profile
- **Analytics:** `onboarding_completed { screens_viewed: 15, duration_seconds: number }`

---

## 4. Paywall Strategy

### Pricing

| Plan | Price | Free Trial | Purpose |
|---|---|---|---|
| Weekly | $4.99/week | None | Anchor/decoy — makes monthly look reasonable |
| Monthly | $7.99/month | None | Middle option |
| **Yearly** | **$49.99/year ($4.17/mo)** | **3-day free trial** | **Target plan — best LTV** |

### RevenueCat integration

- Use RevenueCat SDK for subscription management
- RevenueCat Paywalls v2 for remote paywall configuration (can update without app release)
- RevenueCat Experiments for A/B testing paywall variants
- Built-in exit offer support for dismiss recovery

### Paywall trigger points (post-onboarding)

After onboarding, the paywall resurfaces at these moments:

| Trigger | When | Condition |
|---|---|---|
| `premium_feature_tap` | User taps a premium-gated feature | Always (unless premium) |
| `first_evening_checkin` | After first evening check-in completion | If not yet subscribed |
| `day_3_fallback` | Day 3 app open | If never saw post-onboarding paywall |
| `widget_teaser` | Taps widget preview card on home | Always (unless premium) |
| `milestone_celebration` | Reaches streak milestone | If not yet subscribed |

### Suppression rules (prevent paywall fatigue)

| Rule | Description |
|---|---|
| `just_missed` | Don't show paywall right after a missed day |
| `stacked_with_progressive` | Don't show paywall + progressive prompt same session |
| `cooldown_active` | 48h cooldown after dismiss |
| `already_premium` | Never show to active subscribers |

### App Store Connect settings

- **Enable Billing Grace Period:** 16 days (recovers ~75% of failed payments)
- **Scope:** All Renewals (including transitions from free trial to paid)
- RevenueCat handles grace period automatically — subscriber stays active during retry period

### Premium features (Free vs Premium)

| Feature | Free | Premium |
|---|---|---|
| Daily pledge + check-in | Yes | Yes |
| Streak tracking | Yes | Yes |
| Vela mascot (all base states) | Yes | Yes |
| Science-backed facts | Yes | Yes |
| Evening reminders | Yes | Yes |
| Basic insights (7-day) | Yes | Yes |
| Streak freeze tokens | No | 3/month |
| Custom pledges | No | Yes |
| Advanced insights (30-day+) | No | Yes |
| Focus block presets | No | Yes |
| Milestone celebrations (30+) | No | Yes |
| Home screen widgets | No | Yes |
| Premium themes | No | Yes |

---

## 5. Data Model Changes

### New fields on UserProfileLocal

```typescript
type UserProfileLocal = {
  // Existing fields (unchanged)
  anonymousId: string;
  firstName?: string;
  whyPrimary?: string;
  whyShort?: string;
  timezone: string;
  analyticsOptIn: boolean;
  createdAt: string;
  onboardingCompleted: boolean;

  // NEW — Onboarding survey data
  detoxTargets?: string[];        // what they're detoxing from
  dailyTimeLost?: string;         // "1-2h", "2-4h", "4-6h", "6+"
  lifeImpacts?: string[];         // how it affects them
  priorAttempts?: string;         // "many", "once", "first"
  targetStreakDays?: number;      // 7, 14, or 30
  commitmentMade?: boolean;       // signed the hold-to-commit pledge
  commitmentText?: string;        // full commitment statement text
};
```

### Updated OnboardingStep type

```typescript
type OnboardingStep =
  | "welcome"
  | "detox_targets"
  | "time_lost"
  | "life_impact"
  | "prior_attempts"
  | "why"
  | "name"
  | "personal_plan"
  | "science_benefits"
  | "challenge_length"
  | "commitment"
  | "paywall"
  | "first_pledge"
  | "reminder_time"
  | "complete";
```

### Updated OnboardingProgress type

```typescript
type OnboardingProgress = {
  currentStep: OnboardingStep;
  completed: boolean;
  // Existing milestones
  whySet: boolean;
  firstPledgeTaken: boolean;
  reminderTimeSet: boolean;
  // NEW milestones
  detoxTargetsSet: boolean;
  commitmentMade: boolean;
  paywallSeen: boolean;
  paywallResult: "subscribed" | "dismissed" | "skipped" | null;
};
```

### Storage schema version

Increment `STORAGE_SCHEMA_VERSION` to handle migration from old onboarding state.
Old users who completed the original onboarding skip the new flow.
New users get the new 15-screen flow.

---

## 6. Analytics Events

### New onboarding events

| Event | Properties | Trigger |
|---|---|---|
| `onboarding_started` | `{ version: 2 }` | Screen 1 load |
| `onboarding_step_viewed` | `{ step: OnboardingStep, stepNumber: number }` | Each screen load |
| `onboarding_detox_targets` | `{ targets: string[], count: number }` | Screen 2 submit |
| `onboarding_time_lost` | `{ hours: string }` | Screen 3 submit |
| `onboarding_life_impacts` | `{ impacts: string[], count: number }` | Screen 4 submit |
| `onboarding_prior_attempts` | `{ answer: string }` | Screen 5 submit |
| `onboarding_why_set` | `{ source: "preset" \| "custom" }` | Screen 6 submit |
| `onboarding_name_set` | `{ provided: boolean }` | Screen 7 submit/skip |
| `onboarding_challenge_set` | `{ days: number }` | Screen 10 submit |
| `onboarding_commitment_signed` | `{ days: number, hasName: boolean }` | Screen 11 complete |
| `paywall_shown` | `{ trigger: "onboarding" }` | Screen 12a load |
| `paywall_plan_selected` | `{ plan: "weekly" \| "monthly" \| "yearly" }` | User taps plan |
| `paywall_dismissed` | `{ trigger: "onboarding" }` | User taps "Not now" |
| `paywall_recovery_shown` | `{}` | Screen 12b load |
| `paywall_recovery_converted` | `{ plan: string }` | User subscribes from 12b |
| `paywall_recovery_dismissed` | `{}` | User taps "Continue for Free" |
| `onboarding_completed` | `{ version: 2, duration_seconds: number, subscribed: boolean }` | Screen 15 |

### Funnel analysis

Track drop-off at each step. Key conversion metrics:
- **Onboarding completion rate** (screen 1 → screen 15)
- **Paywall view rate** (screen 1 → screen 12a)
- **Install-to-trial rate** (download → trial start)
- **Trial-to-paid rate** (trial start → first payment)
- **Dismiss recovery rate** (12b shown → 12b converted)

---

## 7. Technical Architecture

### New dependencies

```json
{
  "lottie-react-native": "~7.3.1"
}
```

`lottie-react-native` is bundled in Expo Go SDK 54. No dev build required.

### New route files

```
app/(onboarding)/
├── _layout.tsx              # Updated: progress bar logic, new screen order
├── welcome.tsx              # Rewritten: Lottie Vela bounce-in
├── detox-targets.tsx        # NEW
├── time-lost.tsx            # NEW
├── life-impact.tsx          # NEW
├── prior-attempts.tsx       # NEW
├── why.tsx                  # Rewritten: new position, different framing
├── name.tsx                 # Rewritten: new position, new copy
├── personal-plan.tsx        # NEW
├── science-benefits.tsx     # NEW
├── challenge-length.tsx     # NEW
├── commitment.tsx           # NEW
├── paywall.tsx              # NEW (replaces app/paywall.tsx)
├── dismiss-recovery.tsx     # NEW
├── first-pledge.tsx         # Rewritten: Lottie Vela transition
├── reminder-time.tsx        # Rewritten: expanded time picker, pre-permission context
└── complete.tsx             # Rewritten: Lottie celebration
```

### New feature modules

```
src/features/onboarding/
├── contracts.ts             # Updated: new types
├── state.ts                 # Updated: new steps, migration
├── selectors.ts             # Updated: new queries
├── progressBar.ts           # NEW: progress calculation for 15 screens
└── surveyData.ts            # NEW: survey response storage/retrieval

src/features/premium/
├── contracts.ts             # Existing (types already defined)
├── revenueCatClient.ts      # NEW: RevenueCat SDK wrapper
├── entitlements.ts          # NEW: entitlement checking
├── paywallTrigger.ts        # NEW: trigger engine + suppression
└── paywallState.ts          # NEW: paywall analytics state
```

### Shared UI components (new)

```
src/ui/components/
├── Vela.tsx                 # Rewritten: Lottie-based
├── OnboardingProgressBar.tsx # NEW
├── SurveyCard.tsx           # NEW: reusable tappable card for survey screens
├── HoldToCommitButton.tsx   # NEW: hold-to-sign interaction
├── PricingCard.tsx          # NEW: paywall pricing option
├── TrialTimeline.tsx        # NEW: visual trial timeline
└── MicroInsight.tsx         # NEW: contextual insight card
```

### Hold-to-commit implementation

```typescript
// Uses react-native-gesture-handler LongPressGestureHandler
// + react-native-reanimated for ring fill animation
// Ring fills over 2.5 seconds
// On complete: haptic success + Vela celebrate + stamp animation
// On release early: ring resets smoothly
```

---

## 8. Science Copy Requirements

All claims on the science benefits screen (Screen 9) must:

1. Be sourced from peer-reviewed research or established behavioral science
2. Use hedged language ("can improve", "has been shown to", not "will" or "guarantees")
3. Pass the existing `check:copy` script validation
4. Have source citations documented (not shown in UI, but tracked in code comments)

### Pre-approved claim patterns

- "Reducing screen time has been shown to improve focus and attention span" (multiple studies)
- "Digital detox is associated with reduced anxiety and better sleep quality" (systematic review evidence)
- "People who track habits daily are significantly more likely to sustain long-term change" (behavioral science meta-analyses)

### Prohibited claims

- Specific percentage improvements without peer-reviewed source
- Medical claims ("cures anxiety", "treats ADHD")
- Guaranteed outcomes ("you will sleep better")

---

## 9. Design Rules

### Visual consistency

- All screens use same background (#0f0f0f), text color (#f5f2ed), accent (#5bb5a2)
- Amber (#e8a838) reserved for: Vela glow, milestone moments, commitment stamp, "You're ready" title
- Cards use consistent corner radius, spacing, and touch targets
- Haptic feedback: soft tap on card selection, success on pledge/commitment

### Copy tone

- Warm, calm, grounding (never aggressive or guilt-based)
- Second person ("you", "your") — never clinical or generic
- Questions are conversational, not clinical surveys
- Micro-insights are supportive, not preachy
- Paywall copy is identity-based, not feature-based

### Animation rules

- Vela Lottie animations are the only complex animations in onboarding
- Progress bar advance: 300ms ease-out
- Card selection: instant highlight, 100ms haptic delay
- Screen transitions: slide_from_right, standard expo-router timing
- Hold-to-commit ring: 2.5s linear fill, bounce on completion
- No confetti library — use Lottie for any particle effects

### Accessibility

- All Vela states have descriptive `accessibilityLabel`
- All cards are `accessibilityRole="button"` with descriptive labels
- Progress bar: `accessibilityRole="progressbar"` with value
- Hold-to-commit: must also support single-tap alternative for accessibility
- Time picker: full VoiceOver support with label for each option
- Respect `reduceMotion` setting: skip Vela animations, show static frame instead

---

## Appendix: Research Sources

### Onboarding conversion
- Personalized onboarding increases completion by 35% (UserGuiding)
- Progress bars boost completion from 74% to 83% (A/B test, reference manual)
- Onboarding paywalls account for ~50% of trial starts (RevenueCat)
- Five Minute Journal's onboarding redesign: 20% ARPU increase, 10% more trials, 14% more conversions (RevenueCat)
- Moving paywall to onboarding: 2x install-to-trial, 50% more paywall views (RevenueCat)

### Paywall design
- Reducing overloaded feature lists increased conversion by 72% (RevenueCat)
- Animated paywalls produce 2.9x higher conversion (Business of Apps)
- Emotional copy converts 28% better than rational copy (Ranktracker)
- User's name on paywall: 17% conversion lift (NamiML)
- Monthly framing for annual price: 60% ARPU growth (Mojo via RevenueCat)
- Transaction abandon paywalls: 17% of total revenue (Superwall, 500K users)

### Mascot & animation
- Lottie: works in Expo Go SDK 54, ~7.3.1 version
- AI asset creation: LottieFiles Creator, Lottielab, Recraft AI
- Rive: better quality but requires dev build (not Expo Go compatible)

### Pricing psychology
- 3 pricing options with decoy effect: significant conversion increase (NamiML)
- Hiding monthly plan behind "view all": 15-20% lift in yearly subs (RevenueCat)
- Shorter plans as anchor: 10-15% additional revenue per user (Superwall)

### App Store
- Billing grace period (16 days): recovers ~75% of failed payments (Apple)
- RevenueCat handles grace period automatically
