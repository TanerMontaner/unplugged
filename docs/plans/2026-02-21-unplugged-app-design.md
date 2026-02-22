# Unplugged — Comprehensive App Design & Build Specification

**Version:** v1.0
**Date:** February 2026
**Status:** Approved for implementation
**App:** Unplugged — Dopamine Detox Streak Tracker (iOS)
**Stack:** Expo (React Native) + Swift WidgetKit + Supabase + RevenueCat

---

## Table of Contents

1. [Product Positioning](#1-product-positioning)
2. [Emotional Logic & Tone System](#2-emotional-logic--tone-system)
3. [Vela — The Meditative Flame (Mascot Spec)](#3-vela--the-meditative-flame)
4. [Screen Scope (14 Surfaces)](#4-screen-scope)
5. [Promise Loop — The Retention Engine](#5-promise-loop--the-retention-engine)
6. [Progressive Setup — Continuous Never-Ending Onboarding](#6-progressive-setup)
7. [Feature Scope (Free vs Premium)](#7-feature-scope)
8. [Technical Architecture](#8-technical-architecture)
9. [Repository Structure](#9-repository-structure)
10. [Data Model](#10-data-model)
11. [Widget Architecture (Native Swift WidgetKit)](#11-widget-architecture)
12. [Analytics Plan](#12-analytics-plan)
13. [Premium & Monetization Strategy](#13-premium--monetization-strategy)
14. [Focus Blocks (Science-Based)](#14-focus-blocks)
15. [AI Development Guardrails](#15-ai-development-guardrails)
16. [Science Copy Guardrails](#16-science-copy-guardrails)
17. [App Store Compliance](#17-app-store-compliance)
18. [Risk Register](#18-risk-register)
19. [Build Phases Overview](#19-build-phases-overview)
20. [Module-by-Module Build Spec](#20-module-by-module-build-spec)
21. [Pre-Launch & Submission](#21-pre-launch--submission)
22. [Marketing Strategy](#22-marketing-strategy)

---

## 1. Product Positioning

### Core Identity

**Unplugged is celebration + identity-based habit building, not "digital handcuffs."**

Most screen time apps say: "You are weak, we will lock you down."
Unplugged says: "You are becoming someone. Keep the flame alive."

### One-Sentence Pitch

"It's Quittr but for phone addiction — a daily-pledge + streak tracker that turns 'dopamine detox' from a trending hashtag into a daily practice."

### Brand Positioning (Revised)

The "Anti-Opal" instinct is strong, but don't position as "anti-blocking." Blocking comes later.

**The better angle:**
- Unplugged = a presence ritual first, a blocker second
- "You are not a broken person needing handcuffs. You are someone practicing presence."

This supports both:
- **Light mode** (pledge/check-in) — v1
- **Strict mode** (Monk Mode) — future

### Core Emotional Promise

> "Unplugged helps you choose what matters before your phone chooses for you."

### Product Rule

**Every restrictive action must reinforce a meaningful intention.**

So Monk Mode is not: "No, you can't"
It is: "You chose this for a reason — keep going"

Example block copy (future strict mode):
- "You're in Study Mode. 34 minutes left."
- "Remember why: ace your exams."
- "Protect this hour. Your future self is watching."

---

## 2. Emotional Logic & Tone System

### Emotional Strategy for Retention

Most screen-time apps make users feel: controlled, guilty, behind.

Unplugged makes users feel: **intentional, calm, capable, proud of consistency.**

That's what drives streak retention and premium conversion.

### The Behavioral Loop (Retention Engine)

```
Identity → Ritual → Reflection → Evidence → Celebration
```

- **Identity:** "I'm someone who chooses presence."
- **Ritual:** Morning pledge (light Vela)
- **Reflection:** Evening check-in (did I honor it?)
- **Evidence:** Streak + milestones + patterns
- **Celebration:** Small, earned, calm reward

### Tone Pillars

| Pillar | Description |
|--------|-------------|
| Calm | Never noisy |
| Grounding | Never preachy |
| Warm | Never clinical |
| Respectful | Never shaming |
| Confident | Never cutesy/self-help cringe |

### Tone Rules

- No "addict" framing
- No guilt ("you failed")
- No fake neuro claims
- No manipulative urgency
- No aggressive profanity in product UI

### Visual Language

**Palette (semantic roles):**

| Color | Hex | Role |
|-------|-----|------|
| Deep ink | `#0f0f0f` | Primary background (rest, stillness) |
| Soft off-white | `#f5f2ed` | Primary text (warm readability) |
| Calm blue-green | `#5bb5a2` | Active progress, buttons, "in progress" |
| Warm amber | `#e8a838` | Milestone glow, Vela core, "earned" |
| Muted gray | `#6b7280` | Supporting text, inactive states |

**Critical design rule:** Do not use amber for everything. Amber is for earned moments only (milestones, pledge success, Vela ignition). That makes it feel valuable.

### Motion Language

**Principle:** 95% calm, 5% delight.

**Motion rules:**
- No constant looping animation except subtle breathing
- No jitter unless used intentionally (and sparingly)
- Use motion to signal: state change, emotional feedback, ritual completion

**Haptic rules:**
- Soft tap on pledge
- Gentle success on check-in
- No harsh error haptics for misses

If Vela moves too much, it will feel like a distraction (or worse, like a notification). The magic is in stillness + small responsive moments.

---

## 3. Vela — The Meditative Flame

### Role

Vela is not "a cute character." Vela is the **UI metaphor for your habit state.**

### System Mapping (Product Language)

| Action | Vela Behavior |
|--------|---------------|
| Onboarding | Meet Vela |
| Pledge | Light Vela |
| Consistency | Keep Vela steady |
| Slip | Vela dims (never punished) |
| Milestone | Vela matures |

### Visual Spec

- **Form:** Rounded droplet flame silhouette. Minimal geometry (vector-friendly, scalable). No detailed face lines.
- **Face:** Two off-white eyes. No mouth by default. Emotion mostly through motion + brightness.
- **Why minimal:** Keeps Vela premium, calm, not childish, cheap to animate consistently.

### Motion States

| State | Behavior |
|-------|----------|
| **Idle (default)** | Slow breathing pulse (8-10s cycle), tiny brightness shift, no random flicker |
| **Pledge taken** | Brighten, blink, soft "settling" motion (exhale), short amber glow pulse |
| **Day completed (Yes)** | Slightly taller flame, brief orbit spark, glow ring pulse (1x), milestone: stronger celebration layer |
| **Miss / "Not really"** | Dimmer, slightly smaller, slow blink, tiny shiver (very subtle), no sad cartoon face |
| **At-risk prompt (future)** | Vela steady, not frantic. Calm pulse + reason text |

### Milestone Evolution (Keep Subtle)

| Milestone | Visual Change |
|-----------|---------------|
| 7 days | Steadier flame + tiny orbit spark |
| 30 days | Minimal lantern cradle appears |
| 90 days | Soft blue-green aura detail |
| 365 days | "Golden Hour Vela" celebration screen (special), then daily form returns with subtle permanent aura |

**Rule:** Milestone visuals should not make the home screen busier over time.

### Future Monetization Role

Vela can become a premium personalization engine later:
- Aura styles
- Lantern skins
- Celebration styles
- Mood/tone packs (gentle / firm / monk)

### Implementation Warning

Don't over-animate. If Vela moves too much, it feels like a distraction. Think: 95% calm, 5% delight.

---

## 4. Screen Scope

### Rule

Keep v1 to 12-14 surfaces total (screens + key sheets), not counting widgets.

### A) Day 0 Onboarding (6 screens)

**Screen 1 — Welcome**
- Vela appears (gentle pulse)
- "Welcome to Unplugged"
- CTA: Start

**Screen 2 — Your Why (most important screen)**
- "What are you unplugging for?"
- Quick choices + optional custom text: ace my exams, better sleep, be present, focus at work, reduce anxiety
- Saves: `vision_statement` + `vision_short` (widget-safe short line)

**Screen 3 — Name (optional)**
- Optional, local-only
- Trust copy: "Stored on this device"

**Screen 4 — First Pledge**
- Show Day 1 pledge card
- CTA: Light Vela (Take my pledge)
- Success animation + haptic

**Screen 5 — Evening Ritual Setup**
- "When should Vela check in tonight?"
- Time picker
- Then ask notification permission (only now)
- App works even if denied (manual check-in remains)

**Screen 6 — Premium Preview (soft)**
- No hard paywall. Just a preview:
  - "Keep your why visible all day"
  - Preview of Vela Vision Widget (premium)
  - CTA: "Maybe later" / CTA: "See Premium"

### B) Core App (5 screens)

**Screen 7 — Home (Daily Ritual) — THE screen**
- Greeting + Vela
- Big streak number
- Today's pledge card
- Why card (free)
- Primary CTA changes by state:
  - Before pledge: "Take My Pledge"
  - After pledge: "Promise Made ✓"
  - Evening: "Check in tonight"
  - Day complete: "Day complete ✓"
- Below fold: Next check-in time, next milestone, "Protect my promise" (focus block entry), "Why it works" (education link)

**Screen 8 — Evening Check-In**
- Two primary buttons: "Yes, I kept it" / "Not really"
- Optional trigger log on "Not really"
- No shame copy
- Reflection is skippable

**Screen 9 — Streak & Milestones**
- Streak number + next milestone progress
- Milestone cards (free + premium tiers)
- Shareable celebration entry point

**Screen 10 — Why It Works (Optional education)**
- Calm, non-medical language
- Habits / cues / attention / consistency
- No hard "dopamine reset timeline" claims

**Screen 11 — Settings**
- Notification times
- Analytics consent toggle
- Privacy links
- Feedback form
- Restore purchases
- Future: account/sync, data deletion/export

### C) Progressive Setup Sheets/Modals (3 surfaces)

These are staged prompts, not onboarding screens.

**Sheet 12 — "Pick One App" (Day 3)**
- Choose your biggest distraction
- Manual focus helper in v1
- Future Screen Time picker integration

**Sheet 13 — Monk Mode Preset (Day 5)**
- Preset cards: Study (45 min), Work (60 min), Sleep wind-down (30 min)
- Duration + tone (gentle / firm)
- Reason preview

**Sheet 14 — Strict Mode / Power Features Intro (Day 7)**
- Introduced after momentum
- Explains stronger guardrails + personalization
- Can transition to paywall

### D) Monetization (1 screen)

**Paywall (post-value only)**
- Shown after: first evening completion OR Day 3+ behavior milestone
- Sells outcomes, not features: stronger routines, premium Focus Modes, custom Vela themes, cloud sync, advanced insights

### What is NOT in v1 Screen Scope

- Widget preview screen (removed from onboarding)
- Widgets themselves (separate native extension)
- Screen Time API setup flow
- Custom shield designer
- Writing mode editor
- Detailed analytics dashboard

---

## 5. Promise Loop — The Retention Engine

### The Loop (Every Day)

**Morning (Open Loop):**
- User takes a pledge
- Vela lights up
- App shows: Today's pledge, their personal "why," tonight's checkpoint time
- Copy: "Promise made. We'll check in at 9:00 PM."
- This creates a **mental contract**

**Daytime (Keep the Why Visible):**
- **Free:** In-app "Why Card" on home screen (always visible)
- **Premium:** Vela Vision Widget (home/lock screen) — short personalized motivation line, Vela state, streak, pledge status

**Evening (Close the Loop):**
- Notification references the morning promise: "How did today's promise go?" / "Did you keep Vela steady today?"
- The reward is not just streak number:
  - Vela animation (completion state)
  - Progress ring to next milestone
  - "Tomorrow plan" micro-step (optional)

**What gets evening return:**
1. Open loop tension
2. Identity consistency ("I'm someone who checks in")
3. Emotional reward (Vela + streak + progress)
4. Low friction (10-second check-in)

### Tomorrow Seed

After evening check-in, one-tap "Tomorrow's focus":
- "After dinner"
- "While studying"
- "Before bed"

This plants the next day's intention — turning tonight's check-in into tomorrow's commitment.

---

## 6. Progressive Setup

### Principle

Start dead simple. Unlock power after trust. Users shouldn't configure a lifestyle system before they've felt one tiny win.

### Progressive Setup Ladder

**Day 0 (first session) — Goal: first win in < 45 sec**
- Welcome (meet Vela)
- Optional name
- One "Why"
- First pledge
- Success moment (Vela lights)
- Enter app home
- No paywall. No notification permission. No app-blocking setup.

**Day 1-2 (after first return)**
- Prompt: "Want a gentle reminder tomorrow morning?"
- Time picker sheet
- Ask notification permission (contextual, after user chooses time)

**Day 3**
- Prompt: "Want help with your biggest distraction?"
- Pick one app to practice with this week
- Manual focus timer + self-report mode in v1

**Day 5**
- Suggest one Monk Mode preset: Study (45 min), Work (60 min), Sleep wind-down (30 min)
- Explain benefit simply

**Day 7**
- After milestone celebration: "You've built momentum. Want stronger guardrails?"
- Free: basic strict mode features
- Premium: presets, custom shield style, advanced automations, insights

### Progressive Setup Engine (Continuous — Never Ends)

Rules engine that suggests one next step at a time, based on:
- Streak, misses, time of use, feature usage, user goal, premium status

**Stage 0 (Day 0):** One-tap pledge + one "why" line
**Stage 1 (Day 1-2):** Add reminder times
**Stage 2 (Day 3+):** Suggest one app/category to "watch"
**Stage 3 (Day 5+):** Suggest one replacement habit
**Stage 4 (Day 7+):** Introduce 90-min Focus Block (premium)
**Stage 5 (Week 2+):** Suggest Monk Mode Lite
**Stage 6 (Week 3+):** Suggest Vela Vision Widget (premium) — best moment for widget paywall
**Stage 7 (Ongoing forever):** Weekly "Life changed?" check-in with dynamic reconfiguration

### Trigger Rules

Each setup suggestion should:
- Appear only after a success event
- Be dismissible
- Snooze if ignored
- Not stack multiple asks in one session

### Analytics (Must-Have)

Track each progressive prompt as a funnel:
- `setup_prompt_shown`
- `setup_prompt_dismissed`
- `setup_prompt_accepted`
- `setup_prompt_snoozed`
- `setup_step_completed`

Properties: step, day_since_install, streak_length, source_surface

---

## 7. Feature Scope

### v1 Launch — Free (Must Feel Complete)

- Onboarding (fast, trust-first)
- Daily pledge
- Evening check-in
- Streak system
- Basic milestones (7, 14, 30)
- Why/Vision card (in-app)
- Simple trigger logging (why user slipped)
- Notification reminders
- "Why it works" education (non-medical wording)
- Basic focus block timer (90/45/25 min included)

### v1 Launch — Premium (Must Be Worth Paying For)

- **Vela Vision Widgets** (Home + Lock Screen) — biggest premium hook
- **Focus Blocks** (90-min, 45-min, 25-min presets; custom modes)
- Advanced milestones (60/90/180/365) + premium artwork
- Custom pledge packs + custom "Why" messages
- Personalized insights (weekly patterns, trigger trends)
- Premium reflections/coaching prompts
- Theme polish (dark variants / Vela skins, subtle)
- Streak freeze tokens (limited)

### Future Roadmap

**v1.1:** Screen Time API integration (free basic), premium coaching/insights, "Protect the Promise" modes
**v1.2:** Monk Mode presets, custom shield screens, replacement actions, advanced widgets
**v1.3+:** iPad, Mac companion, community challenges, cross-device cloud sync (premium)

---

## 8. Technical Architecture

### Stack (Final)

| Layer | Technology |
|-------|-----------|
| App Framework | Expo (React Native) + Expo Router |
| Language | TypeScript (strict mode) |
| Animation | react-native-reanimated |
| Notifications | expo-notifications (local) |
| Haptics | expo-haptics |
| Localization | expo-localization |
| Sharing | expo-sharing |
| Local Storage | AsyncStorage (non-sensitive) |
| Secure Storage | expo-secure-store (future tokens only) |
| Backend | Supabase (analytics + feedback only) |
| Payments | RevenueCat (react-native-purchases + react-native-purchases-ui) |
| Native iOS | Swift WidgetKit extension (premium widgets) |
| Shared Data | App Groups (main app ↔ widget) |

### Key Decisions

- **No auth in v1.** No login/signup. Zero friction. Anonymous device ID only.
- **Local-first.** All user data stays on device. Supabase is analytics-only.
- **AsyncStorage** for non-sensitive state (not expo-sqlite for v1). SecureStore for future sensitive items.
- **RevenueCat requires development build** (not Expo Go) for testing.
- **Native Swift WidgetKit** (not Expo Widgets wrapper) for full control and stability.

### iOS Constraints (AI Must Know)

- iOS apps **cannot directly close other apps** or show full-screen overlays on top of other apps
- Real "blocking/shielding" requires Apple's **Screen Time / Family Controls** framework (future feature)
- No fake claims like "Unplugged closes Instagram after 15 min"
- v1 focus blocks are behavior contracts, not force-blocking

---

## 9. Repository Structure

```
unplugged/
├─ app/
│  ├─ _layout.tsx
│  ├─ index.tsx                         # route redirect
│  ├─ (onboarding)/
│  │  ├─ _layout.tsx
│  │  ├─ welcome.tsx
│  │  ├─ name.tsx
│  │  ├─ why.tsx
│  │  ├─ first-pledge.tsx
│  │  ├─ reminder-time.tsx
│  │  └─ complete.tsx
│  ├─ (main)/
│  │  ├─ _layout.tsx
│  │  ├─ home.tsx
│  │  ├─ checkin.tsx
│  │  ├─ milestones.tsx
│  │  ├─ insights.tsx
│  │  ├─ focus-block.tsx
│  │  ├─ progressive-setup.tsx
│  │  └─ settings.tsx
│  ├─ paywall.tsx
│  ├─ modal/
│  │  ├─ commit-hold.tsx
│  │  ├─ reason-editor.tsx
│  │  ├─ reflection-log.tsx
│  │  └─ premium-widget-preview.tsx
│  └─ debug/
│     ├─ events.tsx
│     ├─ flags.tsx
│     └─ widget-preview.tsx
│
├─ src/
│  ├─ core/
│  │  ├─ constants/
│  │  │  ├─ colors.ts
│  │  │  ├─ spacing.ts
│  │  │  ├─ timings.ts
│  │  │  ├─ premium.ts
│  │  │  └─ science-facts.ts
│  │  ├─ storage/
│  │  │  ├─ keys.ts
│  │  │  ├─ storage.ts
│  │  │  ├─ migrations.ts
│  │  │  └─ secure.ts
│  │  ├─ analytics/
│  │  │  ├─ events.ts
│  │  │  ├─ tracker.ts
│  │  │  ├─ queue.ts
│  │  │  └─ supabaseTransport.ts
│  │  ├─ notifications/
│  │  │  ├─ permissions.ts
│  │  │  ├─ scheduler.ts
│  │  │  ├─ handlers.ts
│  │  │  └─ copy.ts
│  │  ├─ localization/
│  │  │  └─ timezone.ts
│  │  ├─ navigation/
│  │  │  └─ routes.ts
│  │  ├─ revenuecat/
│  │  │  ├─ client.ts
│  │  │  ├─ entitlements.ts
│  │  │  ├─ paywall.ts
│  │  │  └─ customerInfoSync.ts
│  │  ├─ widget/
│  │  │  ├─ widgetPayload.ts
│  │  │  ├─ widgetBridge.ts
│  │  │  ├─ widgetDeepLinks.ts
│  │  │  └─ widgetPremiumState.ts
│  │  ├─ errors/
│  │  │  ├─ errorBoundary.tsx
│  │  │  ├─ logger.ts
│  │  │  └─ userSafeError.ts
│  │  └─ featureFlags/
│  │     ├─ flags.ts
│  │     └─ resolver.ts
│  │
│  ├─ features/
│  │  ├─ onboarding/
│  │  │  ├─ state.ts
│  │  │  ├─ selectors.ts
│  │  │  └─ contracts.ts
│  │  ├─ pledge/
│  │  │  ├─ pledgeEngine.ts
│  │  │  ├─ streakMachine.ts
│  │  │  ├─ checkinRules.ts
│  │  │  └─ contracts.ts
│  │  ├─ why/
│  │  │  ├─ whyModel.ts
│  │  │  ├─ whyPrompts.ts
│  │  │  └─ contracts.ts
│  │  ├─ focus/
│  │  │  ├─ focusModes.ts
│  │  │  ├─ sessionEngine.ts
│  │  │  ├─ replacementIdeas.ts
│  │  │  └─ contracts.ts
│  │  ├─ progressiveSetup/
│  │  │  ├─ engine.ts
│  │  │  ├─ rulebook.ts
│  │  │  └─ contracts.ts
│  │  ├─ milestones/
│  │  │  ├─ milestones.ts
│  │  │  ├─ badgeUnlocks.ts
│  │  │  ├─ shareCard.ts
│  │  │  └─ contracts.ts
│  │  ├─ premium/
│  │  │  ├─ gating.ts
│  │  │  ├─ paywallTriggers.ts
│  │  │  ├─ trialExperiment.ts
│  │  │  └─ contracts.ts
│  │  └─ settings/
│  │     ├─ privacy.ts
│  │     ├─ consent.ts
│  │     └─ dataDeletion.ts
│  │
│  ├─ ui/
│  │  ├─ components/
│  │  │  ├─ Vela.tsx
│  │  │  ├─ PledgeCard.tsx
│  │  │  ├─ WhyCard.tsx
│  │  │  ├─ StreakRing.tsx
│  │  │  ├─ MilestoneBadge.tsx
│  │  │  ├─ PremiumBadge.tsx
│  │  │  ├─ HoldToCommit.tsx
│  │  │  ├─ CTAButton.tsx
│  │  │  └─ Screen.tsx
│  │  ├─ animations/
│  │  │  ├─ velaAnimations.ts
│  │  │  ├─ confetti.ts
│  │  │  └─ microInteractions.ts
│  │  └─ theme/
│  │     ├─ tokens.ts
│  │     ├─ dark.ts
│  │     └─ typography.ts
│  │
│  ├─ types/
│  │  ├─ domain.ts
│  │  ├─ analytics.ts
│  │  ├─ premium.ts
│  │  └─ widget.ts
│  │
│  └─ utils/
│     ├─ date.ts
│     ├─ time.ts
│     ├─ validation.ts
│     ├─ id.ts
│     └─ json.ts
│
├─ supabase/
│  ├─ migrations/
│  │  ├─ 001_events.sql
│  │  ├─ 002_feedback.sql
│  │  ├─ 003_rls.sql
│  │  └─ 004_policies.sql
│  └─ README.md
│
├─ native/
│  ├─ widget-extension-template/
│  │  ├─ UnpluggedWidget/
│  │  │  ├─ UnpluggedWidget.swift
│  │  │  ├─ UnpluggedWidgetBundle.swift
│  │  │  ├─ TimelineProvider.swift
│  │  │  ├─ WidgetEntryView.swift
│  │  │  ├─ SharedPayload.swift
│  │  │  ├─ AppGroupReader.swift
│  │  │  └─ DeepLinkBuilder.swift
│  │  └─ Info.plist.template
│  └─ ios-bridge/
│     ├─ WidgetBridgeModule.swift
│     └─ WidgetBridgeModule.m
│
├─ plugins/
│  ├─ withUnpluggedWidget.ts
│  ├─ withAppGroups.ts
│  └─ withFontsAndAssets.ts
│
├─ scripts/
│  ├─ docs-sync.mjs
│  ├─ verify-doc-versions.mjs
│  ├─ generate-pledges.mjs
│  ├─ check-copy-claims.mjs
│  ├─ prebuild-ios.sh
│  └─ release-checklist.mjs
│
├─ tests/
│  ├─ unit/
│  │  ├─ streakMachine.test.ts
│  │  ├─ checkinRules.test.ts
│  │  ├─ progressiveSetupEngine.test.ts
│  │  ├─ premiumGating.test.ts
│  │  ├─ widgetPayloadSchema.test.ts
│  │  └─ analyticsEvents.test.ts
│  ├─ integration/
│  │  ├─ onboarding-flow.test.ts
│  │  ├─ pledge-checkin-loop.test.ts
│  │  └─ paywall-triggering.test.ts
│  └─ e2e/
│     ├─ maestro/
│     │  ├─ onboarding.yaml
│     │  ├─ checkin.yaml
│     │  ├─ paywall.yaml
│     │  └─ premium-widget-cta.yaml
│     └─ README.md
│
├─ docs/
│  ├─ vendor/
│  │  ├─ expo-router.md
│  │  ├─ expo-notifications.md
│  │  ├─ expo-haptics.md
│  │  ├─ expo-localization.md
│  │  ├─ expo-sharing.md
│  │  ├─ expo-async-storage.md
│  │  ├─ expo-eas-ios-capabilities.md
│  │  ├─ expo-app-extensions.md
│  │  ├─ supabase-rls.md
│  │  ├─ supabase-js.md
│  │  ├─ supabase-api-keys.md
│  │  ├─ revenuecat-expo.md
│  │  ├─ revenuecat-paywalls.md
│  │  ├─ revenuecat-customer-info.md
│  │  ├─ apple-app-review-guidelines.md
│  │  ├─ apple-widgetkit-notes.md
│  │  └─ apple-screen-time-notes.md
│  ├─ sources.lock.json
│  ├─ implementation-rules.md
│  ├─ event-taxonomy.md
│  ├─ copy-claims-register.md
│  ├─ streak-machine-spec.md
│  └─ release-checklist.md
│
├─ .github/
│  └─ workflows/
│     ├─ ci.yml
│     ├─ preview-build.yml
│     └─ release.yml
│
├─ app.config.ts
├─ eas.json
├─ package.json
├─ tsconfig.json
├─ eslint.config.js
└─ README.md
```

---

## 10. Data Model

### Local Storage (AsyncStorage)

All user data stays on device. AsyncStorage is explicitly unencrypted — fine for non-sensitive state.

**Stored locally:**
- `anonymous_id`
- `first_name` (optional)
- `why_primary` + `why_short` (widget-safe)
- `onboarding_state`
- `streak_state`
- `last_pledge_date`
- `checkin_history` (bounded)
- `notification_times`
- `progressive_setup_state`
- `analytics_consent`
- `cached_premium_state` (non-authoritative cache)
- `widget_payload_cache`

**Not stored in AsyncStorage:** auth tokens (future), anything secret, raw receipts, service keys.

### Streak State Machine (Critical)

```typescript
type StreakState = {
  streakCount: number;
  lastPledgeLocalDate?: string;       // YYYY-MM-DD in user locale
  lastCheckinLocalDate?: string;
  todayStatus: "unpledged" | "pledged" | "checked_yes" | "checked_no";
  freezeTokensRemaining: number;      // premium
  pendingRetroCheckinForDate?: string;
  graceWindowEndsAtISO?: string;
  version: 1;
};
```

**Rules:**
- Pledge can happen once/day
- Evening check-in allowed once/day
- Grace window (e.g. +2h)
- Retroactive prompt next morning (1 day max)
- Time zone shift safe handling (local date keys, not UTC-only)
- "Not really": no shame, apply streak freeze logic (free limited / premium expanded)
- Only `checked_in_success` increments streak

**Daily states:** `not_started` → `pledged` → `checked_in_success` | `checked_in_miss` | `grace_pending`

### Supabase Schema (Analytics Only)

**`events` table:**
- `event_id` uuid primary key
- `anonymous_id` text not null
- `session_id` text not null
- `event_name` text not null
- `event_version` int not null default 1
- `properties` jsonb not null default '{}'
- `created_at` timestamptz not null default now()

**`feedback` table:**
- `feedback_id` uuid primary key
- `anonymous_id` text not null
- `category` text not null
- `message` text not null
- `app_version` text
- `created_at` timestamptz not null default now()

**RLS policies:** INSERT only. No public SELECT. No UPDATE/DELETE from client. All analytics are write-only from the app.

**Critical:** Never use service_role key in mobile app code. Anon/publishable key only.

---

## 11. Widget Architecture

### Strategy

Native Swift WidgetKit extension (not Expo Widgets wrapper). Premium-only, with free teaser state.

### Data Sharing Model

App Group shared storage between app and widget extension.

**Shared payload (single JSON):**

```typescript
type WidgetPayloadV1 = {
  version: 1;
  updatedAtISO: string;
  premiumUnlocked: boolean;
  firstName?: string;
  whyShort?: string;          // max 42 chars
  velaState: "idle" | "lit" | "steady" | "dim";
  streakCount: number;
  pledgedToday: boolean;
  nextMilestone: number;
  currentPhaseLabel?: string;
};
```

App writes payload whenever: pledge taken, check-in completed, why updated, streak changes, premium state changes.

### Premium Gating (App Store Safe)

Widget extension does NOT run purchase flows.

- **Free user:** Tasteful locked state: "Unlock Vela widgets in Unplugged" + deep-link tap to `unplugged://paywall/widgets`
- **Premium/trial user:** Full widget content

### v1 Widget Families

- **Small Home Screen:** Streak + Vela + pledge status
- **Medium Home Screen (hero premium):** Vela + whyShort + streak + next milestone / today status

### Future (v1.x)

- Lock Screen accessory widgets: `accessoryInline` (short "why" or streak), `accessoryRectangular` (Vela + why + status)

### Build Requirements

- App Groups entitlement (app + widget)
- Widget extension target
- Expo config plugins for entitlements
- Source-controlled native template files in `native/widget-extension-template/`

---

## 12. Analytics Plan

### Event Taxonomy

All event names are string literals in one file only (`src/core/analytics/events.ts`). No ad hoc events.

**Acquisition / Onboarding:**
- `onboarding_started`
- `onboarding_step_viewed`
- `onboarding_completed`
- `notification_permission_prompted`
- `notification_permission_result`

**Core Loop:**
- `pledge_taken`
- `checkin_opened`
- `checkin_completed_yes`
- `checkin_completed_no`
- `checkin_missed`
- `streak_milestone_reached`

**Why/Vision Retention:**
- `vision_created`
- `vision_edited`
- `vision_card_viewed`
- `focus_block_started`
- `focus_block_completed`
- `focus_block_interrupted`

**Monetization:**
- `paywall_shown`
- `paywall_closed`
- `trial_started`
- `purchase_completed`
- `purchase_restored`
- `widget_teaser_seen`
- `widget_enabled`

**Progressive Setup:**
- `setup_suggestion_shown`
- `setup_suggestion_accepted`
- `setup_suggestion_dismissed`

### KPIs (Profit-Oriented)

**Retention:**
- D1 retention, D7 retention
- Evening check-in completion rate
- % users with 3+ check-ins in first week

**Activation:**
- Time to first pledge
- % users who set a why
- % users who complete first evening check-in

**Monetization:**
- Paywall → trial conversion
- Trial → paid conversion
- Premium attach rate by day 7 / day 30
- Widget adoption among premium users

**Derived metric:** "Promise completion rate" = pledges taken ÷ evening check-ins completed. This tells you if the loop is psychologically working.

---

## 13. Premium & Monetization Strategy

### Pricing

| Plan | Price | Trial |
|------|-------|-------|
| Monthly | $4.99 | No trial |
| Yearly | $29.99 | **7-day free trial** (aligned with 7-day milestone) |

### Paywall Timing (2-Stage Strategy)

**Soft teaser (Day 1 or after first pledge):**
- No hard sell
- Widget preview card inline: "Keep your why on your home screen" / "Start free trial"

**Primary paywall (first evening check-in OR Day 3, whichever first):**
- User has pledged, experienced the ritual, checked in, felt identity reinforcement
- Sells outcomes: "Keep your why visible all day" (widgets), "Protect deep focus" (focus modes), "See your patterns" (insights)

### Paywall UX Rules

- Clear close button
- Free path visible
- No fake urgency
- No confusing pricing
- Show restore purchases
- Highlight Vela Vision Widgets as hero premium feature

### Suppression Rules

- Don't show immediately after miss
- Don't stack with progressive prompt
- Cooldown after dismiss
- Premium user: never show

### Billing Grace Period

Enable in App Store Connect → Subscriptions. 3 days for failed cards to retry. The manual developer says this recovered ~10% of revenue.

### What Premium Sells (Outcomes, Not Features)

- Keep your why visible all day (widgets)
- Protect deep focus with Vela Blocks (focus modes)
- See your patterns and improve faster (insights)
- Celebrate your journey (advanced milestones + share cards)
- Make it yours (custom pledges, Vela themes)

---

## 14. Focus Blocks

### Science-Based Framing (Safe Wording)

**Allowed:**
- "Many people work best in longer uninterrupted blocks"
- "Research on ultradian rhythms often discusses ~90-minute cycles"
- "After an interruption, people often need ~23 minutes to fully get back on task" (Gloria Mark's research)

**Not allowed:**
- "90 minutes is perfect for everyone"
- "Your brain resets exactly in X time"
- "Harvard proved if you write your goals you become X% more successful" (urban myth)

### v1 Implementation

**Free:** Basic Focus Block timer (25 min, 45 min, 90 min recommended)
**Premium:** Custom presets (Exam Mode, Writing Mode, Film Mode), custom shield screens, multi-block plans

### UX

- Before starting: show user's "why" + "What are you protecting right now?"
- During: Vela "guarding" state, no shaming
- If interrupted and return: gentle fact + "Resume" / "End session"
- After: reflection moment

---

## 15. AI Development Guardrails

### Non-Negotiable Rules (Put in `/docs/implementation-rules.md`)

1. **Do not invent APIs.** Use only package versions in `package.json` and docs in `/docs/vendor`.
2. **Do not change product decisions** listed in section 0.
3. **Do not add packages** without approval.
4. **Do not weaken privacy** (no extra data collection).
5. **Do not add medical claims** to copy.
6. **Do not refactor unrelated files.**
7. **Do not touch native iOS widget files** unless the task explicitly says so.
8. **Do not store sensitive data in AsyncStorage.**
9. **Do not use Supabase service_role in mobile app.**
10. **Do not show paywall in onboarding.**

### Output Format (Every Claude Task)

1. Plan
2. Files to change
3. Patch/code
4. Why this matches docs
5. Tests added/updated
6. Manual QA steps
7. Risks / follow-ups

### Blocker Behavior

If docs are unclear: output `BLOCKER`, name the missing function/API, quote conflicting sources, propose 2 safe options. No guessing.

### Docs Registry

`/docs/sources.lock.json` includes: library name, exact package version, doc URL, retrieval date, scope note. This prevents AI from mixing old/new APIs.

### Claude Prompt Templates

**Bootstrap prompt (once per module):**
```
You are implementing a production mobile app module in a strict codebase.
You MUST follow:
1) /docs/implementation-rules.md
2) /docs/vendor/* relevant docs
3) Existing code patterns in this repo
4) package.json versions only

Do not invent APIs. Do not add dependencies. Do not change product behavior.
Task: [PASTE TASK]
Before coding: List exact files, list docs used, state assumptions.
If any assumption is not confirmed by docs, stop and mark BLOCKER.
```

**Feature prompt:**
```
Implement the feature exactly as specified below.
Feature: [FEATURE SPEC]
Constraints: Keep UX calm/minimal, use typed contracts, add analytics events from canonical taxonomy only, add unit tests, no new dependencies, preserve free vs premium gating rules.
Return: 1) Plan 2) Code changes 3) Tests 4) QA checklist 5) Blockers
```

**Native widget prompt:**
```
Implement or modify ONLY the iOS WidgetKit integration.
Hard constraints: Do not change product UI screens, no purchase flows in widget extension, widget reads shared App Group payload only, premium gating is display-only.
Return: File-by-file changes, entitlement changes, build/test steps, rollback plan.
```

**Bugfix prompt:**
```
Fix the bug with minimal diff. Bug: [PASTE ERROR + REPRO]
Rules: Root-cause first, no broad refactors, add regression test.
Return: 1) Root cause 2) Patch 3) Test 4) QA steps
```

**Copy-writing prompt:**
```
Write in-app copy for Unplugged.
Tone: calm, grounded, premium, encouraging, never shaming, no medical guarantees.
If using science facts: cite from /docs/copy-claims-register.md. If no source exists, do not claim it as fact.
Return: 3 variants (short / medium / premium-focused)
```

---

## 16. Science Copy Guardrails

### Approved Claims (with sources)

**Focus interruption cost:**
- "Research in knowledge work suggests interruptions can create a long recovery cost. Some studies cite ~23 minutes to fully resume an interrupted task."
- Source: Mark et al., Microsoft Research

**90-minute focus blocks:**
- "Many people work best in cycles; studies on ultradian rhythms often discuss ~90-100 minute cycles."
- Source: PubMed (ultradian rhythms in task performance)

**Implementation intentions:**
- "If-then planning" helps goal attainment (meta-analytic support)

**Mental contrasting + implementation intentions (MCII/WOOP):**
- Evidence for improving goal attainment (small-to-moderate effect sizes)

### Disallowed Claims

- "Harvard proved if you write your goals you become X% more successful" (viral myth — Dominican University explicitly calls this an "urban myth")
- "Your dopamine receptors reset in exactly 90 days"
- Any medical/clinical guarantee language
- Any absolute neuroscience claims

### Rule

Every science claim must be tagged internally with a source note before shipping. CI pipeline includes a copy-claims checker that rejects unapproved claims.

---

## 17. App Store Compliance

### Permission Rules

- **No forced push permission.** Core app works without notifications.
- Ask notifications only when user sets a reminder.
- Any data collection must be transparent and user-consented.

### Monetization Rules

- **No monetizing Apple API access itself.** Don't charge for "Screen Time API access." Charge for premium guidance/insights/personalization around it.
- Purchases happen in-app only (no paywall inside widget extension).
- Restore purchases visible in Settings and paywall.

### Privacy Rules

- App Store privacy disclosures must be accurate
- Privacy manifests (PrivacyInfo.xcprivacy) required
- Analytics toggle in Settings
- "Delete local data" button
- Clear privacy links

### Rejection Handling

Expected issue: Privacy policy mismatch. In App Store Connect → App Privacy, do NOT check "tracking" if only using data for internal personalization and anonymous analytics. Resubmit with note explaining data use.

---

## 18. Risk Register

### Critical Risks

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|-----------|
| AI-generated "template app" feel | Medium | High | Strong custom design system + Vela + real interactions + polished copy |
| Widget complexity delays launch | Medium | Medium | Keep scope tiny (small + medium only), no lock-screen on day 1 |
| One Sec adds streak features | 20% | High | Ship fast, build brand. One Sec's identity is "friction" — streaks would dilute it |
| No organic growth traction | 30% | High | Pre-build audience. Beta test messaging. Pivot to BetFree if no traction by month 3 |
| Users churn after novelty | 40% | Medium | Promise loop + streak psychology + milestone celebrations |

### Moderate Risks

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|-----------|
| Premium too aggressive kills trust | Medium | High | Core loop free forever; premium is reinforcement |
| Fake science copy / overclaims | Medium | Medium | Copy claims register + CI checker |
| Screen Time API roadmap delays | Medium | Low | v1 is strong without it; treat as v1.1 accelerator |
| Copycat apps flood the niche | 40% | Medium | First-mover + brand + streak lock-in |

### Low Risks

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|-----------|
| Apple rejects app | 10% | High | Position as Health & Fitness, follow guidelines |
| Legal/regulatory issues | 5% | Medium | No medical claims, wellness app only |
| Scientific pushback on "dopamine detox" | 50% | Low | Doesn't impact consumer behavior |

---

## 19. Build Phases Overview

### Phase A — Foundations (Week 1, first half)

- A1: Repo, docs lock, AI guardrails, CI
- A2: Domain types, local storage, ID/date utilities

### Phase B — Core Retention Engine (Week 1, second half)

- B1: Streak machine + check-in rules + pledge engine (pure functions + tests)
- B2: Notification permission + scheduler + deep links

### Phase C — Onboarding (Week 2, first half)

- C1: Onboarding state + screens (Welcome → Why → Name → First Pledge → Reminder → Complete)

### Phase D — Home Ritual + Evening Check-In (Week 2, second half)

- D1: Home screen + pledge wiring
- D2: Evening check-in + action wiring + retro prompt

### Phase E — Milestones (Week 3, parallel track)

- E1: Milestone engine + screen + shareable cards

### Phase F — Progressive Setup (Week 3, parallel track)

- F1: Rulebook engine + Home prompt UI

### Phase G — Focus Blocks (Week 3, parallel track)

- G1: Session engine + timer screen + premium presets

### Phase H — Analytics (Week 3, parallel track)

- H1: Event definitions + tracker + queue
- H2: Supabase transport + background flush

### Phase I — Premium Monetization (Week 4)

- I1: RevenueCat entitlements + gating helpers
- I2: Paywall triggers + paywall screen

### Phase J — Widgets (Week 5)

- J1: JS payload bridge + App Group write
- J2: Native WidgetKit extension + premium widget UI

### Phase K — Insights + Personalization (Week 4-5, parallel)

- K1: Insights aggregation + screen
- K2: Why editor + widget-safe text

### Phase L — Settings + Privacy (Week 4, parallel)

- L1: Settings screen + feedback + privacy controls

### Phase M — Polish + Release (Week 6)

- M1: Motion tuning + accessibility pass
- M2: Debug screens + release checklist

### Phase N — Pre-Launch (Week 6)

- N1: App Store assets + landing page + legal docs + submission

### Parallelization Rules

**Must be sequential:** A → B → C → D → I → J

**Can parallelize after D is stable:** E, F, G, H, K, L (if domain contracts are frozen)

---

## 20. Module-by-Module Build Spec

### Delivery Rules

- One ticket = one PR
- No AI "mega commits"
- No parallel work on dependent modules
- No UI polish before core state machine + notifications are stable
- No widget work before premium entitlement + widget payload bridge are working

### Global Definition of Done

A ticket is not done unless:
- TypeScript passes
- Lint passes
- Tests added/updated
- No unapproved dependency added
- Analytics events wired (if user-facing)
- Premium gating respected
- No policy/compliance regression
- Manual QA checklist included in PR description

---

### Phase A — Foundations

#### Ticket A1.1 — Initialize repo + baseline tooling

**Goal:** Create a stable Expo + TS base with folder structure and tooling rails.
**Dependencies:** none

**Files:** `app/`, `src/`, `docs/`, `tests/`, `tsconfig.json`, lint/format config, `package.json`, `app.config.ts`, `eas.json`

**Acceptance criteria:**
- Expo app boots on simulator/device
- TypeScript strict mode enabled
- Folder structure matches agreed architecture
- No feature code yet
- CI script placeholders exist

**Tests:** none (baseline smoke only)
**Analytics:** none

---

#### Ticket A1.2 — Docs Registry + sources lock

**Goal:** Create internal docs registry and version lock that AI must use.
**Dependencies:** A1.1

**Files:** `docs/registry.md`, `docs/sources.lock.json`, `docs/implementation-rules.md`, `docs/copy-claims-register.md`, `docs/event-taxonomy.md`, `scripts/verify-doc-versions.mjs`

**Acceptance criteria:**
- Every framework/service listed with version, docs URL, scope
- Implementation rules file exists and is strict
- Copy claims register includes approved + disallowed wording
- Script validates required fields in sources.lock.json

**Tests:** script validates sources.lock.json
**Analytics:** none

---

#### Ticket A1.3 — CI pipeline baseline

**Goal:** Add CI checks so AI mistakes are caught immediately.
**Dependencies:** A1.1, A1.2

**Files:** `.github/workflows/ci.yml`, lint/typecheck/test scripts, `scripts/check-copy-claims.mjs`

**Acceptance criteria:**
- PRs run: install, typecheck, lint, unit tests, copy claims checker
- CI fails if disallowed phrases found in user-facing copy constants

**Tests:** one dummy failing phrase test fixture
**Analytics:** none

---

#### Ticket A2.1 — Domain types + contracts

**Goal:** Define all typed domain contracts before UI exists.
**Dependencies:** A1.x

**Files:** `src/types/domain.ts`, `src/types/premium.ts`, `src/types/widget.ts`, `src/features/*/contracts.ts`

**Acceptance criteria:**
- Types for: user profile, streak state, pledge/check-in, focus session, progressive setup prompt, premium entitlement, widget payload
- No `any`. Exported from central index.

**Tests:** compile-only
**Analytics:** none

---

#### Ticket A2.2 — Local storage wrapper + schema versioning

**Goal:** Single typed storage layer with migration support.
**Dependencies:** A2.1

**Files:** `src/core/storage/storage.ts`, `keys.ts`, `migrations.ts`, `secure.ts` (stub)

**Acceptance criteria:**
- Typed get/set/remove wrappers
- Centralized storage keys
- Schema version migration function
- Safe JSON parse (no crashes on malformed data)
- AsyncStorage only used through wrapper

**Tests:** migration v0→v1, corrupted JSON fallback, missing key defaults
**Analytics:** `app_storage_migrated` (optional)

---

#### Ticket A2.3 — ID/session utilities + date helpers

**Goal:** Utilities for IDs, local-date keys, timezone-safe helpers.
**Dependencies:** A2.1

**Files:** `src/utils/id.ts`, `date.ts`, `time.ts`, `src/core/localization/timezone.ts`

**Acceptance criteria:**
- anonymous_id generator, session ID generator
- `getLocalDateKey()` helper
- Safe local time formatting helpers
- Timezone refresh helper for app foreground

**Tests:** midnight edge cases, timezone formatting
**Analytics:** none

---

### Phase B — Core Retention Engine

#### Ticket B1.1 — Streak state machine (THE BACKBONE)

**Goal:** Formal streak machine as pure functions with exhaustive tests.
**Dependencies:** A2.x

**Files:** `src/features/pledge/streakMachine.ts`, `contracts.ts`, `docs/streak-machine-spec.md`, `tests/unit/streakMachine.test.ts`

**Acceptance criteria:**
- Pure functions only (no UI, no storage, no side effects)
- Supports: one pledge/day, one check-in/day, yes/no outcomes, grace window hooks, freeze token support
- Returns next state + reason codes

**Tests (exhaustive):**
- Pledge twice same day
- Check-in without pledge
- Yes check-in updates streak
- No check-in behavior
- Duplicate check-in submission
- Consecutive misses
- State serialization round-trip

**Analytics:** none (pure logic)

---

#### Ticket B1.2 — Check-in timing rules

**Goal:** Build timing rules separately from streak logic.
**Dependencies:** B1.1, A2.3

**Files:** `src/features/pledge/checkinRules.ts`, `tests/unit/checkinRules.test.ts`

**Acceptance criteria:**
- Rule helpers: is within check-in window, grace window end, retro-checkin eligibility
- Local-date-safe. No storage/UI coupling.

**Tests:** exact boundary at reminder time, +2h grace edge, retro cutoff, timezone shift edge
**Analytics:** none

---

#### Ticket B1.3 — Pledge engine (message selection)

**Goal:** Pledge message engine with no-repeat logic.
**Dependencies:** A2.1, A2.2

**Files:** `src/features/pledge/pledgeEngine.ts`, `src/core/constants/pledges.ts`, `tests/unit/pledgeEngine.test.ts`

**Acceptance criteria:**
- Pulls from approved pledge pool
- Avoids immediate repeats
- Supports custom premium pledges later
- Deterministic if seeded (for tests)

**Tests:** no repeat consecutive days, fallback with small pool, custom merge ordering
**Analytics:** none

---

#### Ticket B2.1 — Notification permission service

**Goal:** Permission handling with correct UX timing (no first-launch prompt).
**Dependencies:** A2.x

**Files:** `src/core/notifications/permissions.ts`, `copy.ts`

**Acceptance criteria:**
- Get current status, request permission (only via explicit UI call)
- No auto-request on startup
- Copy variants for morning/evening prompts

**Tests:** status mapping, denied state, no accidental auto-request
**Analytics:** `notification_permission_prompted`, `notification_permission_result`

---

#### Ticket B2.2 — Local notification scheduler

**Goal:** Schedule/cancel morning and evening reminders.
**Dependencies:** B2.1, A2.2, A2.3

**Files:** `src/core/notifications/scheduler.ts`, `contracts.ts`

**Acceptance criteria:**
- Schedules morning + evening local notifications
- Updates when times change
- Cancel/reschedule support
- Stores notification IDs
- Personalized "why" in copy if available

**Tests:** schedule both, reschedule, cancel, no crash if permission denied
**Analytics:** `reminders_scheduled`, `reminders_rescheduled`, `reminders_disabled`

---

#### Ticket B2.3 — Notification tap handling + deep links

**Goal:** Route notification taps into correct screens.
**Dependencies:** B2.2, app routing shell

**Files:** `src/core/notifications/handlers.ts`, `routes.ts`, `app/_layout.tsx`

**Acceptance criteria:**
- Morning reminder → Home/Pledge, Evening reminder → Check-in
- Safe fallback if payload missing
- No duplicate navigation loops

**Tests:** parse payload → route mapping, fallback behavior
**Analytics:** `notification_opened`

---

### Phase C — Onboarding

#### Ticket C1.1 — Onboarding state store + selectors

**Goal:** Centralize onboarding data before building screens.
**Dependencies:** A2.x

**Files:** `src/features/onboarding/state.ts`, `selectors.ts`, `contracts.ts`

**Acceptance criteria:**
- Stores: optional name, primary why, short why, reminder time prefs, onboarding progress
- Can resume interrupted onboarding
- Clear selectors for UI

**Tests:** partial resume, complete detection, reset
**Analytics:** none

---

#### Ticket C1.2 — Onboarding screens (Welcome → Why → Name → First Pledge)

**Goal:** Trust-first onboarding to first ritual moment.
**Dependencies:** C1.1, B1.3, basic UI components

**Files:** `app/(onboarding)/welcome.tsx`, `why.tsx`, `name.tsx`, `first-pledge.tsx`, UI components: `Vela.tsx`, `CTAButton.tsx`, `WhyCard.tsx`, `PledgeCard.tsx`

**Acceptance criteria:**
- Correct screen order
- "Why" collected before first pledge
- Name optional, local-only
- First pledge triggers Vela + haptic + local state
- No paywall shown

**Tests:** button states, integration flow
**Analytics:** `onboarding_step_viewed`, `why_created`, `pledge_taken`, `onboarding_progress_saved`

---

#### Ticket C1.3 — Reminder time setup + permission ask

**Goal:** Ask for reminder time and notification permission at the right moment.
**Dependencies:** C1.2, B2.1, B2.2

**Files:** `app/(onboarding)/reminder-time.tsx`, `complete.tsx`

**Acceptance criteria:**
- User picks evening reminder time
- Permission requested only after explicit "Enable reminders" CTA
- "Skip / I'll check in manually" path works
- Schedules reminders if granted
- Onboarding completes cleanly

**Tests:** denied/granted/skip paths
**Analytics:** `notification_permission_prompted`, `notification_permission_result`, `onboarding_completed`, `reminders_scheduled`

---

### Phase D — Home Ritual + Evening Check-In

#### Ticket D1.1 — Home screen shell

**Goal:** Main Home screen with pledge state, Vela, streak, and why.
**Dependencies:** B1.x, C1.x

**Files:** `app/(main)/home.tsx`, `Vela.tsx`, `StreakRing.tsx`, `PledgeCard.tsx`, `WhyCard.tsx`

**Acceptance criteria:**
- Shows: greeting, streak, Vela, today's pledge, why card, next check-in time
- CTA changes by state: Take My Pledge → Promise Made ✓ → Check in tonight → Day complete ✓

**Tests:** render states, CTA transitions
**Analytics:** `home_viewed`, `why_card_viewed`

---

#### Ticket D1.2 — Pledge action wiring

**Goal:** Wire "Take My Pledge" to streak machine + storage + Vela + events.
**Dependencies:** D1.1, B1.1, B1.3

**Files:** `src/features/pledge/pledgeActions.ts`, integration test

**Acceptance criteria:**
- Pledge once/day, updates state, persists
- Vela animation + haptic trigger
- Widget payload snapshot stub

**Tests:** successful flow, duplicate blocked, persistence reload
**Analytics:** `pledge_taken`, `streak_updated`

---

#### Ticket D2.1 — Check-in screen UI

**Goal:** Fast evening check-in (<10 sec path).
**Dependencies:** D1.x, B1.2

**Files:** `app/(main)/checkin.tsx`, `app/modal/reflection-log.tsx`

**Acceptance criteria:**
- Two primary actions: "Yes, I kept it" / "Not really"
- Optional trigger chips on "Not really"
- No shame copy. Reflection skippable.

**Tests:** UI states, chip selection
**Analytics:** `checkin_viewed`, `reflection_prompt_viewed`

---

#### Ticket D2.2 — Check-in action wiring + streak update

**Goal:** Wire outcomes to domain logic and persistence.
**Dependencies:** D2.1, B1.1, B1.2

**Files:** `src/features/pledge/checkinActions.ts`, integration test

**Acceptance criteria:**
- Yes updates streak. Not really updates state (soft miss/freeze).
- Respects timing rules. Duplicates blocked.
- Updates Vela state + milestone progress.

**Tests:** yes flow, not really flow, grace window, retro, duplicate
**Analytics:** `evening_checkin_submitted`, `streak_updated`, `reflection_logged`

---

#### Ticket D2.3 — Retro check-in prompt

**Goal:** Prompt user to close yesterday if missed.
**Dependencies:** D2.2

**Files:** `src/features/pledge/retroPrompt.ts`, Home banner

**Acceptance criteria:**
- Banner appears only when eligible
- One-tap opens check-in for prior day
- Expires after cutoff
- Doesn't stack with premium prompts

**Tests:** shown/hidden conditions, cutoff
**Analytics:** `retro_checkin_prompt_shown`, `retro_checkin_opened`

---

### Phase E — Milestones

#### Ticket E1.1 — Milestone engine + unlock tracking

**Goal:** Milestone thresholds and unlock state.
**Dependencies:** D2.2

**Files:** `src/features/milestones/milestones.ts`, `badgeUnlocks.ts`

**Acceptance criteria:**
- Thresholds defined (free + premium)
- Unlock detection from streak updates
- Persists, easy to add future milestones

**Tests:** exact threshold, no duplicates, premium gating
**Analytics:** `streak_milestone_reached`

---

#### Ticket E1.2 — Milestones screen UI

**Dependencies:** E1.1
**Shows unlocked/current/locked milestones. Premium visible but clearly marked.**
**Analytics:** `milestones_viewed`, `premium_feature_tapped`

---

#### Ticket E1.3 — Shareable milestone cards

**Dependencies:** E1.2
**Generates branded share content. No personal data by default. Uses expo-sharing.**
**Analytics:** `milestone_share_initiated`, `milestone_share_completed`

---

### Phase F — Progressive Setup

#### Ticket F1.1 — Progressive setup rulebook + engine core

**Goal:** Engine that chooses the next best prompt forever.
**Dependencies:** D2.x, E1.x

**Files:** `src/features/progressiveSetup/rulebook.ts`, `engine.ts`, `contracts.ts`

**Acceptance criteria:**
- Inputs: streak, misses, days since install, premium status, reminder/widget/focus status
- Outputs one prompt at a time
- Snooze/dismiss support
- No prompt immediately after "Not really"

**Tests:** one prompt max, priority ordering, snooze, no-prompt conditions
**Analytics:** `progressive_prompt_shown`

---

#### Ticket F1.2 — Progressive prompt UI (Home card)

**Dependencies:** F1.1, D1.1
**One card on Home. Accept/snooze/dismiss. Doesn't stack with retro prompt.**
**Analytics:** `progressive_prompt_shown/accepted/snoozed/dismissed`

---

### Phase G — Focus Blocks

#### Ticket G1.1 — Focus mode config + session engine

**Goal:** Focus session domain logic (90m default).
**Dependencies:** A2.x

**Acceptance criteria:**
- Presets: 90 min (default), 45 min, 25 min
- Start/pause/complete/cancel
- Tracks interruption count
- Future "words target" extensible

**Tests:** start/complete, pause/resume, interruption, invalid transitions
**Analytics:** none (domain layer)

---

#### Ticket G1.2 — Focus Block screen UI + timer

**Dependencies:** G1.1, D1.x
**Shows "why" before start. Timer + Vela guarding. Interruption flow: Resume/End. Science-safe fact line.**
**Analytics:** `focus_block_started/completed/interrupted/abandoned`

---

#### Ticket G1.3 — Premium focus presets + gating

**Dependencies:** G1.2
**Free users keep basic presets. Premium adds customization. Tapping premium → soft paywall.**
**Analytics:** `premium_feature_tapped`, `paywall_shown`

---

### Phase H — Analytics Transport

#### Ticket H1.1 — Canonical event definitions

**Goal:** Finalize event taxonomy in code with typed payloads.
**Dependencies:** A1.2, A2.1

**All event names centralized. Helper `track(eventName, payload)` validates shape. No ad hoc strings.**
**Tests:** payload validation, unknown event rejection

---

#### Ticket H1.2 — Tracker + consent-aware queue

**Dependencies:** H1.1, A2.2
**Tracking no-ops if disabled. Events queued locally. Retry metadata. Session ID auto-attached. Survives app restarts.**
**Tests:** consent off, queue insert, retry count, drain prep

---

#### Ticket H2.1 — Supabase transport (insert-only)

**Dependencies:** H1.2
**Anon key only. Batched inserts. No reads. Marks sent/failed.**
**Tests:** flush success, partial failure, no config fallback

---

#### Ticket H2.2 — Background flush integration

**Dependencies:** H2.1
**Flush on app start/foreground. Throttled. Safe offline. Never blocks UI.**

---

### Phase I — Premium Monetization

#### Ticket I1.1 — RevenueCat client + entitlement service

**Goal:** Single premium source of truth.
**Dependencies:** A1.x, H1.1

**Acceptance criteria:**
- Normalized entitlement state: free | trial | active | expired
- Caches last known state locally
- Refresh on-demand

**Tests:** status mapping, fallback to cache, expired trial
**Analytics:** `premium_status_refreshed`, `purchase_restored`

---

#### Ticket I1.2 — Premium gating helpers

**Dependencies:** I1.1
**Centralized gates: `canUseWidgets()`, `canUseAdvancedMilestones()`, etc. Trial = premium-active.**
**Tests:** gate for free/trial/active/expired

---

#### Ticket I2.1 — Paywall trigger engine

**Goal:** Decide when to show paywall.
**Dependencies:** I1.2, D2.2, F1.1

**Triggers:** after first evening check-in, Day 3 fallback, premium feature tap
**Suppression:** not after miss, not stacked with progressive, cooldown after dismiss
**Tests:** each trigger, suppression, premium no-show
**Analytics:** `paywall_trigger_eligible`, `paywall_trigger_suppressed`

---

#### Ticket I2.2 — Paywall screen + offerings

**Dependencies:** I2.1, I1.1
**Yearly + monthly. Trial badge. Close button. Restore purchases. Vela Vision Widgets highlighted.**
**Analytics:** `paywall_shown/closed`, `trial_started`, `purchase_completed/failed/restored`

---

### Phase J — Widgets (Native Swift)

#### Ticket J1.1 — Widget payload schema + snapshot builder

**Dependencies:** D1.x, D2.x, I1.2
**Typed payload generation. Schema versioned. Length limits enforced.**
**Tests:** free/premium payloads, truncation, missing data fallback

---

#### Ticket J1.2 — App Group write bridge (JS → shared storage)

**Dependencies:** J1.1
**JS writes to shared App Group. Safe no-op on non-iOS. Plugin sets entitlement.**
**Tests:** JS serialization, manual QA for iOS
**Analytics:** `widget_payload_updated`

---

#### Ticket J2.1 — Widget target + App Group config

**Dependencies:** J1.2
**Expo config plugin adds WidgetKit target. App Groups entitlement on app + widget. Survives prebuild.**

---

#### Ticket J2.2 — Widget data reader + timeline provider (Swift)

**Dependencies:** J2.1, J1.2
**Reads shared payload. Decodes safely. Produces timeline entries. Fallback for missing/corrupt.**

---

#### Ticket J2.3 — Premium widget UI (small + medium)

**Dependencies:** J2.2, I1.2, J1.1
**Small: Vela + streak. Medium: Vela + whyShort + pledge status + milestone.**
**Free: locked teaser. Premium: full content. Tap deep-links into app.**
**Analytics (app-side):** `widget_opened`, `widget_unlock_viewed`

---

### Phase K — Insights + Personalization

#### Ticket K1.1 — Insights aggregation engine

**Dependencies:** D2.x, G1.x
**Local aggregation: weekly completion rate, misses by category, best/worst days, focus completion.**
**Tests:** aggregation, empty data, mixed weeks

---

#### Ticket K1.2 — Insights screen UI + premium gating

**Dependencies:** K1.1, I1.2
**Free: teaser. Premium: full summaries. Paywall on premium tap.**
**Analytics:** `insights_viewed`, `premium_feature_tapped`

---

#### Ticket K2.1 — Why editor + widget-safe version

**Dependencies:** C1.x, J1.1
**Create/update vision/why. Validates widget length. Updates payload snapshot.**
**Analytics:** `why_updated`, `widget_payload_updated`

---

### Phase L — Settings + Privacy

#### Ticket L1.1 — Settings screen + notification controls

**Dependencies:** B2.x, C1.3
**Edit name, why, reminder times, toggle haptics, toggle analytics.**
**Analytics:** `settings_viewed`, `settings_updated`, `analytics_opt_in_changed`

---

#### Ticket L1.2 — Feedback form → Supabase

**Dependencies:** H2.1, L1.1
**Submit bug/feature. Validates non-empty. Offline-safe.**
**Analytics:** `feedback_submitted`, `feedback_submit_failed`

---

#### Ticket L1.3 — Privacy + restore purchases + legal

**Dependencies:** I1.1, L1.1
**Analytics toggle, delete local data (with confirmation), restore purchases, privacy/terms links, app version.**
**Analytics:** `local_data_deleted`, `purchase_restored`, `legal_link_opened`

---

### Phase M — Polish + Release

#### Ticket M1.1 — Motion tuning

**Tune to "95% calm / 5% delight." Reduced motion support. No constant flicker.**

---

#### Ticket M1.2 — Accessibility pass

**Labels, touch targets, contrast, basic dynamic type. Prioritize Home, Check-in, Onboarding, Paywall, Settings.**

---

#### Ticket M2.1 — Debug screens + feature flags

**Simulate premium, inspect event queue, reset onboarding/streak, trigger widget preview. Hidden from production.**

---

#### Ticket M2.2 — Release checklist + preflight script

**Script checks: app version, legal URLs, no banned claims, no debug flags, required env vars.**

---

### Phase N — Pre-Launch

#### Ticket N1.1 — App Store assets

**Screenshots (6.7" + 6.5"), app icon, description, keywords, age rating, App Privacy section.**
**Keywords:** dopamine detox, quit scrolling, digital detox, phone addiction, brain rot, dopamine fast

---

#### Ticket N1.2 — Landing page (1-hour build)

**Next.js. AI-generated. Hero + 3 feature cards + download CTA. iPhone mockups from Figma. Deploy to Vercel.**

---

#### Ticket N1.3 — Legal docs

**Privacy Policy + Terms of Use via ChatGPT. Host on landing page site. Not final lawyer-reviewed but launch-safe.**

---

#### Ticket N1.4 — App Store submission

**`eas build --platform ios` → Apple Transporter for speed → Submit.**
**Handle rejection: fix App Privacy "tracking" checkboxes if needed. Resubmit with note.**

---

## 21. Pre-Launch & Submission

### Landing Page

- Next.js project, AI-generated (90%)
- Hero: "Take back your attention" + iPhone mockup + download CTA
- 3 feature cards: Daily Pledge & Streaks, Dopamine Reset Education, Home Screen Widgets
- Deploy to Vercel (free)

### Legal

- Privacy Policy + Terms of Use generated via ChatGPT
- Host at `[domain]/privacy` and `[domain]/terms`
- Consult real lawyer as revenue grows

### Submission

- `eas build --platform ios`
- Apple Transporter app on Mac (skip free-tier queue)
- Fill App Store Connect metadata

### Rejection Handling

- Expected: Privacy policy mismatch
- Fix: Uncheck "tracking" in App Privacy if only using data for internal personalization
- Resubmit with polite note. Review: 24-48 hours.

---

## 22. Marketing Strategy

### ASO (Day 1-5)

Use Astro for keyword research. Target: Popularity > 20, Difficulty < 50.

| Keyword | Competition |
|---------|-------------|
| dopamine detox | Very Low |
| dopamine fast | Very Low |
| brain rot | Very Low |
| quit scrolling | Low |
| digital detox | Low |
| phone addiction | Medium |

**Title:** "Unplugged: Dopamine Detox Tracker"
**Subtitle:** "Daily Pledge & Streak Counter"

### "Free Lifetime" Velocity Hack (Day 1-3)

- Make Premium 100% free (lifetime access) for launch days
- Post on Reddit (r/AppRaven), Telegram, deal groups
- Target: 500-1000 downloads + 10-20 reviews
- Purpose: download velocity for App Store algorithm, not revenue

### Paid Acquisition: TikTok Ads (Day 7+)

- TikTok Ads Manager + Events SDK (native code needed)
- Goal: App Install. Type: Smart Campaign.
- Targeting: iOS, USA + UK + AU + CA, English
- Budget: $30/day. Use ad credit coupons ($200 spend = $200 free)
- Creative ideas: iPhone home screen with widget, "Day X" streak footage, split screen calm vs chaos

### Conversion Optimization (Week 3+)

- "Hold to commit" screen before paywall
- Progress bar during onboarding
- Billing Grace Period enabled
- Target: 80%+ onboarding completion, 30%+ trial-to-paid

### Skip Organic TikTok

Per user decision — the manual's developer confirmed organic content flopped for him.

---

## Appendix: Senior-Dev PR Review Checklist

### Architecture Review

- Did Claude put business logic in UI? (reject)
- Did Claude add new dependencies? (reject unless approved)
- Did Claude duplicate existing helpers? (reject)
- Did Claude bypass storage/analytics wrappers? (reject)

### Product Review

- Does this maintain "celebration, not punishment" tone?
- Is free core still strong?
- Is premium value clear but not coercive?
- Is evening return loop improved or weakened?

### Policy Review

- Any forced permission pattern? (reject)
- Any fake science or absolute claims? (reject)
- Any premium gating on Apple capability access? (reject)

### Quality Review

- Tests present and meaningful?
- Edge cases handled?
- Analytics events correct?
- Offline path safe?

---

## Build Order (First 3 Tickets to Start Immediately)

1. **Ticket B1.1 — Streak state machine** (the backbone)
2. **Ticket B1.2 — Check-in timing rules** (avoids later date/time pain)
3. **Ticket C1.1 — Onboarding state store** (clean onboarding screens)

**Do not let AI build the paywall, widgets, or animations first.**

---

*This document is the single source of truth for all Unplugged product decisions, architecture, and build specifications. All implementation must reference this document. Any changes require explicit approval.*
