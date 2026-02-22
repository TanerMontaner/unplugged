# Onboarding Overhaul & Lottie Mascot — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the 6-screen onboarding with a 15-screen conversion-optimized flow, migrate Vela from PNG to Lottie animations, and integrate RevenueCat for premium subscriptions with a paywall.

**Architecture:** Three workstreams executed in dependency order — (1) foundation types/contracts/state, (2) Lottie Vela component, (3) shared UI components, (4) onboarding screens in flow order, (5) RevenueCat + paywall, (6) integration. Each screen saves data immediately to AsyncStorage (resume-safe). Pure functions for all domain logic. TDD for all non-UI code.

**Tech Stack:** Expo SDK 54, React Native 0.81.5, TypeScript strict, lottie-react-native ~7.3.1, RevenueCat (purchases-react-native), expo-haptics, react-native-gesture-handler, AsyncStorage, Jest + ts-jest.

**Design Doc:** `docs/plans/2026-02-23-onboarding-overhaul-design.md`

---

## Phase O1: Foundation (Types, Contracts, State)

### Task 1: Update onboarding contracts and types

**Files:**
- Modify: `src/features/onboarding/contracts.ts`
- Modify: `src/types/domain.ts`
- Test: `tests/features/onboarding/onboardingState.test.ts` (add new type assertions)

**Step 1: Write failing test for new OnboardingStep type**

```typescript
// In tests/features/onboarding/onboardingState.test.ts — add new describe block
describe("onboarding v2 step order", () => {
  it("contains all 15 steps in correct order", () => {
    expect(STEP_ORDER_V2).toEqual([
      "welcome",
      "detox_targets",
      "time_lost",
      "life_impact",
      "prior_attempts",
      "why",
      "name",
      "personal_plan",
      "science_benefits",
      "challenge_length",
      "commitment",
      "paywall",
      "first_pledge",
      "reminder_time",
      "complete",
    ]);
  });

  it("has 15 steps total", () => {
    expect(STEP_ORDER_V2).toHaveLength(15);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/features/onboarding/onboardingState.test.ts --testNamePattern="onboarding v2" --no-coverage`
Expected: FAIL — `STEP_ORDER_V2` not found

**Step 3: Update contracts.ts with new types**

```typescript
// src/features/onboarding/contracts.ts — replace existing types

export type OnboardingStep =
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

export const STEP_ORDER_V2: OnboardingStep[] = [
  "welcome",
  "detox_targets",
  "time_lost",
  "life_impact",
  "prior_attempts",
  "why",
  "name",
  "personal_plan",
  "science_benefits",
  "challenge_length",
  "commitment",
  "paywall",
  "first_pledge",
  "reminder_time",
  "complete",
];

export type OnboardingProgress = {
  currentStep: OnboardingStep;
  completed: boolean;
  // Existing milestones
  whySet: boolean;
  firstPledgeTaken: boolean;
  reminderTimeSet: boolean;
  // New milestones
  detoxTargetsSet: boolean;
  commitmentMade: boolean;
  paywallSeen: boolean;
  paywallResult: "subscribed" | "dismissed" | "skipped" | null;
};

export type OnboardingStateOps = {
  getProgress: () => Promise<OnboardingProgress>;
  saveProgress: (progress: OnboardingProgress) => Promise<void>;
  advanceStep: (step: OnboardingStep) => Promise<OnboardingProgress>;
  resetOnboarding: () => Promise<void>;
  isCompleted: () => Promise<boolean>;
};
```

**Step 4: Update domain types with new UserProfileLocal fields**

```typescript
// src/types/domain.ts — add new fields to UserProfileLocal
export type UserProfileLocal = {
  // Existing fields (keep all)
  anonymousId: string;
  firstName?: string;
  whyPrimary?: string;
  whyShort?: string;
  timezone: string;
  analyticsOptIn: boolean;
  createdAt: string;
  onboardingCompleted: boolean;

  // NEW — Onboarding v2 survey data
  detoxTargets?: string[];
  dailyTimeLost?: string;
  lifeImpacts?: string[];
  priorAttempts?: string;
  targetStreakDays?: number;
  commitmentMade?: boolean;
  commitmentText?: string;
};
```

**Step 5: Run test to verify it passes**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/features/onboarding/onboardingState.test.ts --testNamePattern="onboarding v2" --no-coverage`
Expected: PASS

**Step 6: Run full test suite to check nothing broke**

Run: `cd /home/taner/dev/projects/unplugged && npx jest --no-coverage`
Expected: All existing tests pass

**Step 7: Commit**

```bash
git add src/features/onboarding/contracts.ts src/types/domain.ts tests/features/onboarding/onboardingState.test.ts
git commit -m "feat(onboarding): add v2 step order, progress types, and survey data fields"
```

---

### Task 2: Update onboarding state machine

**Files:**
- Modify: `src/features/onboarding/state.ts`
- Test: `tests/features/onboarding/onboardingState.test.ts`

**Step 1: Write failing tests for v2 state machine**

```typescript
// Add to tests/features/onboarding/onboardingState.test.ts

describe("advanceOnboardingStep v2", () => {
  it("advances from welcome to detox_targets", async () => {
    const progress = await advanceOnboardingStep("detox_targets");
    expect(progress.currentStep).toBe("detox_targets");
  });

  it("sets detoxTargetsSet when advancing past detox_targets", async () => {
    await advanceOnboardingStep("detox_targets");
    const progress = await advanceOnboardingStep("time_lost");
    expect(progress.detoxTargetsSet).toBe(true);
  });

  it("sets commitmentMade when advancing past commitment", async () => {
    // Advance through all steps to commitment
    for (const step of STEP_ORDER_V2.slice(1, 12)) {
      await advanceOnboardingStep(step);
    }
    const progress = await advanceOnboardingStep("first_pledge");
    expect(progress.commitmentMade).toBe(true);
  });

  it("sets paywallSeen when advancing past paywall", async () => {
    for (const step of STEP_ORDER_V2.slice(1, 13)) {
      await advanceOnboardingStep(step);
    }
    const progress = await getOnboardingProgress();
    expect(progress.paywallSeen).toBe(true);
  });

  it("marks completed when reaching complete step", async () => {
    for (const step of STEP_ORDER_V2.slice(1)) {
      await advanceOnboardingStep(step);
    }
    const progress = await getOnboardingProgress();
    expect(progress.completed).toBe(true);
  });
});

describe("v2 default progress", () => {
  it("starts with all new flags as false/null", async () => {
    const progress = await getOnboardingProgress();
    expect(progress.detoxTargetsSet).toBe(false);
    expect(progress.commitmentMade).toBe(false);
    expect(progress.paywallSeen).toBe(false);
    expect(progress.paywallResult).toBeNull();
  });
});
```

**Step 2: Run tests to verify they fail**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/features/onboarding/onboardingState.test.ts --testNamePattern="v2" --no-coverage`
Expected: FAIL

**Step 3: Update state.ts**

Update `DEFAULT_PROGRESS` to include new fields:
```typescript
const DEFAULT_PROGRESS: OnboardingProgress = {
  currentStep: "welcome",
  completed: false,
  whySet: false,
  firstPledgeTaken: false,
  reminderTimeSet: false,
  detoxTargetsSet: false,
  commitmentMade: false,
  paywallSeen: false,
  paywallResult: null,
};
```

Update `STEP_ORDER` reference to use `STEP_ORDER_V2` from contracts.

Update `advanceOnboardingStep` to handle new auto-flags:
```typescript
// New auto-flag logic (add to existing pattern):
if (isStepPast("detox_targets", currentStep, step)) flags.detoxTargetsSet = true;
if (isStepPast("commitment", currentStep, step)) flags.commitmentMade = true;
if (isStepPast("paywall", currentStep, step)) flags.paywallSeen = true;
```

**Step 4: Run tests to verify they pass**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/features/onboarding/onboardingState.test.ts --no-coverage`
Expected: ALL PASS (both old and new tests)

**Step 5: Commit**

```bash
git add src/features/onboarding/state.ts tests/features/onboarding/onboardingState.test.ts
git commit -m "feat(onboarding): update state machine for v2 15-step flow"
```

---

### Task 3: Update onboarding selectors

**Files:**
- Modify: `src/features/onboarding/selectors.ts`
- Test: `tests/features/onboarding/onboardingSelectors.test.ts`

**Step 1: Write failing tests for new selectors**

```typescript
// Add to tests/features/onboarding/onboardingSelectors.test.ts

import { STEP_ORDER_V2 } from "@/features/onboarding/contracts";

describe("getNextOnboardingStep v2", () => {
  it("returns detox_targets after welcome", () => {
    expect(getNextOnboardingStep("welcome")).toBe("detox_targets");
  });

  it("returns paywall after commitment", () => {
    expect(getNextOnboardingStep("commitment")).toBe("paywall");
  });

  it("returns undefined after complete", () => {
    expect(getNextOnboardingStep("complete")).toBeUndefined();
  });
});

describe("getOnboardingProgressPercent", () => {
  it("returns ~10 for welcome", () => {
    expect(getOnboardingProgressPercent("welcome")).toBeCloseTo(0.1, 1);
  });

  it("returns 1 for complete", () => {
    expect(getOnboardingProgressPercent("complete")).toBe(1);
  });

  it("returns 0 for paywall (hidden)", () => {
    expect(getOnboardingProgressPercent("paywall")).toBe(0);
  });
});

describe("getProgressSection", () => {
  it("returns 'about_you' for survey screens", () => {
    expect(getProgressSection("detox_targets")).toBe("about_you");
    expect(getProgressSection("prior_attempts")).toBe("about_you");
  });

  it("returns 'your_plan' for plan screens", () => {
    expect(getProgressSection("why")).toBe("your_plan");
    expect(getProgressSection("science_benefits")).toBe("your_plan");
  });

  it("returns 'get_started' for final screens", () => {
    expect(getProgressSection("challenge_length")).toBe("get_started");
    expect(getProgressSection("complete")).toBe("get_started");
  });
});
```

**Step 2: Run tests to verify they fail**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/features/onboarding/onboardingSelectors.test.ts --testNamePattern="v2|ProgressPercent|ProgressSection" --no-coverage`
Expected: FAIL

**Step 3: Implement new selectors**

```typescript
// Add to src/features/onboarding/selectors.ts

const PROGRESS_PERCENTAGES: Record<OnboardingStep, number> = {
  welcome: 0.10,
  detox_targets: 0.18,
  time_lost: 0.28,
  life_impact: 0.38,
  prior_attempts: 0.48,
  why: 0.58,
  name: 0.65,
  personal_plan: 0.72,
  science_benefits: 0.80,
  challenge_length: 0.85,
  commitment: 0.90,
  paywall: 0,          // hidden on paywall
  first_pledge: 0.95,
  reminder_time: 0.98,
  complete: 1.0,
};

export function getOnboardingProgressPercent(step: OnboardingStep): number {
  return PROGRESS_PERCENTAGES[step];
}

type ProgressSection = "about_you" | "your_plan" | "get_started";

const SECTION_MAP: Record<OnboardingStep, ProgressSection> = {
  welcome: "about_you",
  detox_targets: "about_you",
  time_lost: "about_you",
  life_impact: "about_you",
  prior_attempts: "about_you",
  why: "your_plan",
  name: "your_plan",
  personal_plan: "your_plan",
  science_benefits: "your_plan",
  challenge_length: "get_started",
  commitment: "get_started",
  paywall: "get_started",
  first_pledge: "get_started",
  reminder_time: "get_started",
  complete: "get_started",
};

export function getProgressSection(step: OnboardingStep): ProgressSection {
  return SECTION_MAP[step];
}
```

Update `getNextOnboardingStep` to use `STEP_ORDER_V2`.

**Step 4: Run tests to verify they pass**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/features/onboarding/onboardingSelectors.test.ts --no-coverage`
Expected: ALL PASS

**Step 5: Commit**

```bash
git add src/features/onboarding/selectors.ts tests/features/onboarding/onboardingSelectors.test.ts
git commit -m "feat(onboarding): add v2 selectors for progress percent and sections"
```

---

### Task 4: Create survey data storage module

**Files:**
- Create: `src/features/onboarding/surveyData.ts`
- Test: `tests/features/onboarding/surveyData.test.ts`

**Step 1: Write failing tests**

```typescript
// tests/features/onboarding/surveyData.test.ts

import {
  saveSurveyField,
  getSurveyData,
  getFormattedDetoxTargets,
} from "@/features/onboarding/surveyData";

// Standard AsyncStorage mock (same pattern as other test files)
const mockStore: Record<string, string> = {};
jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn((key: string) => Promise.resolve(mockStore[key] ?? null)),
  setItem: jest.fn((key: string, value: string) => {
    mockStore[key] = value;
    return Promise.resolve();
  }),
}));

beforeEach(() => {
  Object.keys(mockStore).forEach((k) => delete mockStore[k]);
});

describe("saveSurveyField", () => {
  it("saves detoxTargets to user profile", async () => {
    await saveSurveyField("detoxTargets", ["social_media", "gaming"]);
    const data = await getSurveyData();
    expect(data.detoxTargets).toEqual(["social_media", "gaming"]);
  });

  it("saves dailyTimeLost to user profile", async () => {
    await saveSurveyField("dailyTimeLost", "4-6h");
    const data = await getSurveyData();
    expect(data.dailyTimeLost).toBe("4-6h");
  });

  it("preserves existing profile fields", async () => {
    await saveSurveyField("detoxTargets", ["gaming"]);
    await saveSurveyField("dailyTimeLost", "2-4h");
    const data = await getSurveyData();
    expect(data.detoxTargets).toEqual(["gaming"]);
    expect(data.dailyTimeLost).toBe("2-4h");
  });
});

describe("getFormattedDetoxTargets", () => {
  it("formats single target", () => {
    expect(getFormattedDetoxTargets(["social_media"])).toBe("Social media");
  });

  it("formats multiple targets with comma and 'and'", () => {
    expect(getFormattedDetoxTargets(["social_media", "gaming"])).toBe(
      "Social media and Gaming"
    );
  });

  it("formats three+ targets", () => {
    expect(
      getFormattedDetoxTargets(["social_media", "gaming", "news"])
    ).toBe("Social media, Gaming, and News");
  });

  it("returns empty string for empty array", () => {
    expect(getFormattedDetoxTargets([])).toBe("");
  });
});
```

**Step 2: Run tests to verify they fail**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/features/onboarding/surveyData.test.ts --no-coverage`
Expected: FAIL — module not found

**Step 3: Implement surveyData.ts**

```typescript
// src/features/onboarding/surveyData.ts

import { getItem, setItem } from "@/core/storage/storage";
import { STORAGE_KEYS } from "@/core/storage/keys";
import type { UserProfileLocal } from "@/types/domain";

type SurveyField = keyof Pick<
  UserProfileLocal,
  | "detoxTargets"
  | "dailyTimeLost"
  | "lifeImpacts"
  | "priorAttempts"
  | "targetStreakDays"
  | "commitmentMade"
  | "commitmentText"
>;

export async function saveSurveyField<K extends SurveyField>(
  field: K,
  value: UserProfileLocal[K],
): Promise<void> {
  const profile = await getItem<Partial<UserProfileLocal>>(
    STORAGE_KEYS.USER_PROFILE,
    {},
  );
  await setItem(STORAGE_KEYS.USER_PROFILE, { ...profile, [field]: value });
}

type SurveyData = Pick<
  UserProfileLocal,
  | "detoxTargets"
  | "dailyTimeLost"
  | "lifeImpacts"
  | "priorAttempts"
  | "targetStreakDays"
  | "commitmentMade"
  | "commitmentText"
>;

export async function getSurveyData(): Promise<Partial<SurveyData>> {
  const profile = await getItem<Partial<UserProfileLocal>>(
    STORAGE_KEYS.USER_PROFILE,
    {},
  );
  return {
    detoxTargets: profile.detoxTargets,
    dailyTimeLost: profile.dailyTimeLost,
    lifeImpacts: profile.lifeImpacts,
    priorAttempts: profile.priorAttempts,
    targetStreakDays: profile.targetStreakDays,
    commitmentMade: profile.commitmentMade,
    commitmentText: profile.commitmentText,
  };
}

const TARGET_LABELS: Record<string, string> = {
  social_media: "Social media",
  shorts_reels: "Shorts / Reels",
  gaming: "Gaming",
  news: "News",
  youtube_streaming: "YouTube / Streaming",
  dating_apps: "Dating apps",
  all_screens: "All screens",
};

export function getFormattedDetoxTargets(targets: string[]): string {
  if (targets.length === 0) return "";
  const labels = targets.map((t) => TARGET_LABELS[t] ?? t);
  if (labels.length === 1) return labels[0];
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(", ")}, and ${labels[labels.length - 1]}`;
}
```

**Step 4: Run tests to verify they pass**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/features/onboarding/surveyData.test.ts --no-coverage`
Expected: PASS

**Step 5: Commit**

```bash
git add src/features/onboarding/surveyData.ts tests/features/onboarding/surveyData.test.ts
git commit -m "feat(onboarding): add survey data storage with typed field persistence"
```

---

### Task 5: Add new analytics events

**Files:**
- Modify: `src/core/analytics/events.ts`
- Test: `tests/core/analytics/analyticsEvents.test.ts`

**Step 1: Write failing tests for new events**

```typescript
// Add to tests/core/analytics/analyticsEvents.test.ts

describe("onboarding v2 events", () => {
  const newEvents = [
    "onboarding_started",
    "onboarding_detox_targets",
    "onboarding_time_lost",
    "onboarding_life_impacts",
    "onboarding_prior_attempts",
    "onboarding_why_set",
    "onboarding_name_set",
    "onboarding_challenge_set",
    "onboarding_commitment_signed",
    "paywall_plan_selected",
    "paywall_dismissed",
    "paywall_recovery_shown",
    "paywall_recovery_converted",
    "paywall_recovery_dismissed",
  ];

  it.each(newEvents)("has event '%s' in catalog", (event) => {
    expect(ANALYTICS_EVENTS).toHaveProperty(event);
  });

  it("creates valid onboarding_started event", () => {
    const event = createAnalyticsEvent("onboarding_started", { version: 2 });
    expect(event.eventName).toBe("onboarding_started");
    expect(event.properties).toEqual({ version: 2 });
  });

  it("creates valid onboarding_detox_targets event", () => {
    const event = createAnalyticsEvent("onboarding_detox_targets", {
      targets: ["social_media", "gaming"],
      count: 2,
    });
    expect(event.properties.count).toBe(2);
  });

  it("creates valid paywall_plan_selected event", () => {
    const event = createAnalyticsEvent("paywall_plan_selected", {
      plan: "yearly",
    });
    expect(event.properties.plan).toBe("yearly");
  });
});
```

**Step 2: Run tests to verify they fail**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/core/analytics/analyticsEvents.test.ts --testNamePattern="v2" --no-coverage`
Expected: FAIL

**Step 3: Add new events to catalog**

Add to `ANALYTICS_EVENTS` in `src/core/analytics/events.ts`:
```typescript
// Onboarding v2
onboarding_started: "onboarding_started",
onboarding_detox_targets: "onboarding_detox_targets",
onboarding_time_lost: "onboarding_time_lost",
onboarding_life_impacts: "onboarding_life_impacts",
onboarding_prior_attempts: "onboarding_prior_attempts",
onboarding_why_set: "onboarding_why_set",
onboarding_name_set: "onboarding_name_set",
onboarding_challenge_set: "onboarding_challenge_set",
onboarding_commitment_signed: "onboarding_commitment_signed",

// Paywall v2
paywall_plan_selected: "paywall_plan_selected",
paywall_dismissed: "paywall_dismissed",
paywall_recovery_shown: "paywall_recovery_shown",
paywall_recovery_converted: "paywall_recovery_converted",
paywall_recovery_dismissed: "paywall_recovery_dismissed",
```

Add matching entries to `AnalyticsPayloadMap`:
```typescript
onboarding_started: { version: number };
onboarding_detox_targets: { targets: string[]; count: number };
onboarding_time_lost: { hours: string };
onboarding_life_impacts: { impacts: string[]; count: number };
onboarding_prior_attempts: { answer: string };
onboarding_why_set: { source: "preset" | "custom" };
onboarding_name_set: { provided: boolean };
onboarding_challenge_set: { days: number };
onboarding_commitment_signed: { days: number; hasName: boolean };
paywall_plan_selected: { plan: "weekly" | "monthly" | "yearly" };
paywall_dismissed: { trigger: string };
paywall_recovery_shown: {};
paywall_recovery_converted: { plan: string };
paywall_recovery_dismissed: {};
```

**Step 4: Run tests to verify they pass**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/core/analytics/analyticsEvents.test.ts --no-coverage`
Expected: ALL PASS

**Step 5: Commit**

```bash
git add src/core/analytics/events.ts tests/core/analytics/analyticsEvents.test.ts
git commit -m "feat(analytics): add onboarding v2 and paywall event catalog"
```

---

## Phase O2: Lottie Vela Migration

### Task 6: Install lottie-react-native and create mock

**Files:**
- Modify: `package.json`
- Modify: `jest.config.js`
- Create: `tests/__mocks__/lottie-react-native.ts`

**Step 1: Install lottie-react-native**

Run: `cd /home/taner/dev/projects/unplugged && npx expo install lottie-react-native -- --legacy-peer-deps`

Verify: `npm ls lottie-react-native` should show ~7.x.x

**Step 2: Create Jest mock for lottie-react-native**

```typescript
// tests/__mocks__/lottie-react-native.ts

const LottieView = "LottieView";
export default LottieView;
```

**Step 3: Add mock to jest.config.js**

Add to `moduleNameMapper`:
```javascript
"^lottie-react-native$": "<rootDir>/tests/__mocks__/lottie-react-native.ts",
```

**Step 4: Run full test suite to verify nothing broke**

Run: `cd /home/taner/dev/projects/unplugged && npx jest --no-coverage`
Expected: All tests pass

**Step 5: Commit**

```bash
git add package.json package-lock.json jest.config.js tests/__mocks__/lottie-react-native.ts
git commit -m "chore: install lottie-react-native and add Jest mock"
```

---

### Task 7: Create Lottie Vela asset map and types

**Files:**
- Modify: `src/types/domain.ts` (extend VelaState)
- Create: `src/ui/components/velaAssets.ts`
- Test: `tests/ui/velaAssets.test.ts`

**Step 1: Write failing tests**

```typescript
// tests/ui/velaAssets.test.ts

import {
  getVelaAnimation,
  isLoopingState,
  VELA_ANIMATIONS,
} from "@/ui/components/velaAssets";
import type { VelaState } from "@/types/domain";

describe("isLoopingState", () => {
  const looping: VelaState[] = ["idle", "attentive", "lit", "steady", "dim", "patient"];
  const oneShot: VelaState[] = ["bounce-in", "react-dim", "celebrate"];

  it.each(looping)("'%s' is a looping state", (state) => {
    expect(isLoopingState(state)).toBe(true);
  });

  it.each(oneShot)("'%s' is a one-shot state", (state) => {
    expect(isLoopingState(state)).toBe(false);
  });
});

describe("getVelaAnimation", () => {
  it("returns dim asset for dim state regardless of milestone", () => {
    const result = getVelaAnimation("dim", 90);
    expect(result).toBe(VELA_ANIMATIONS.dim);
  });

  it("returns milestone90 for non-dim state at milestone >= 90", () => {
    const result = getVelaAnimation("idle", 90);
    expect(result).toBe(VELA_ANIMATIONS.milestone90);
  });

  it("returns milestone30 for non-dim state at milestone >= 30", () => {
    const result = getVelaAnimation("lit", 30);
    expect(result).toBe(VELA_ANIMATIONS.milestone30);
  });

  it("returns base state animation for no milestone", () => {
    const result = getVelaAnimation("idle", 0);
    expect(result).toBe(VELA_ANIMATIONS.idle);
  });
});
```

**Step 2: Run tests to verify they fail**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/ui/velaAssets.test.ts --no-coverage`
Expected: FAIL

**Step 3: Update VelaState type**

```typescript
// In src/types/domain.ts — replace existing VelaState
export type VelaState =
  | "idle"
  | "bounce-in"
  | "attentive"
  | "react-dim"
  | "lit"
  | "celebrate"
  | "steady"
  | "dim"
  | "patient";
```

**Step 4: Create velaAssets.ts**

```typescript
// src/ui/components/velaAssets.ts

import type { VelaState } from "../../types";

// Placeholder paths — will be replaced with actual Lottie files
// For now, these are require() paths to Lottie JSON files in assets/vela/
export const VELA_ANIMATIONS = {
  idle: require("../../../assets/vela/lottie/vela-idle.json"),
  "bounce-in": require("../../../assets/vela/lottie/vela-bounce-in.json"),
  attentive: require("../../../assets/vela/lottie/vela-attentive.json"),
  "react-dim": require("../../../assets/vela/lottie/vela-react-dim.json"),
  lit: require("../../../assets/vela/lottie/vela-lit.json"),
  celebrate: require("../../../assets/vela/lottie/vela-celebrate.json"),
  steady: require("../../../assets/vela/lottie/vela-steady.json"),
  dim: require("../../../assets/vela/lottie/vela-dim.json"),
  patient: require("../../../assets/vela/lottie/vela-patient.json"),
  milestone30: require("../../../assets/vela/lottie/vela-milestone-30.json"),
  milestone90: require("../../../assets/vela/lottie/vela-milestone-90.json"),
} as const;

const LOOPING_STATES: Set<VelaState> = new Set([
  "idle",
  "attentive",
  "lit",
  "steady",
  "dim",
  "patient",
]);

export function isLoopingState(state: VelaState): boolean {
  return LOOPING_STATES.has(state);
}

export function getVelaAnimation(
  state: VelaState,
  milestone: number,
): (typeof VELA_ANIMATIONS)[keyof typeof VELA_ANIMATIONS] {
  if (state === "dim") return VELA_ANIMATIONS.dim;
  if (milestone >= 90) return VELA_ANIMATIONS.milestone90;
  if (milestone >= 30) return VELA_ANIMATIONS.milestone30;
  return VELA_ANIMATIONS[state];
}
```

**NOTE:** The actual Lottie JSON files need to be created/sourced separately (see Task 8). For tests, the require() calls are mocked by Jest. Create placeholder empty JSON files:

```bash
mkdir -p assets/vela/lottie
for state in idle bounce-in attentive react-dim lit celebrate steady dim patient milestone-30 milestone-90; do
  echo '{"v":"5.0","fr":30,"ip":0,"op":60,"w":512,"h":768,"layers":[]}' > "assets/vela/lottie/vela-${state}.json"
done
```

**Step 5: Add require mock to jest config**

Add to `moduleNameMapper` in `jest.config.js`:
```javascript
"\\.(json)$": "<rootDir>/tests/__mocks__/fileMock.ts",
```

Create `tests/__mocks__/fileMock.ts`:
```typescript
export default "mock-file";
```

**IMPORTANT:** Only add this if the existing tests don't already handle JSON imports. Check first — if tests already pass with JSON imports, skip this step.

**Step 6: Run tests to verify they pass**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/ui/velaAssets.test.ts --no-coverage`
Expected: PASS

**Step 7: Commit**

```bash
git add src/types/domain.ts src/ui/components/velaAssets.ts tests/ui/velaAssets.test.ts assets/vela/lottie/
git commit -m "feat(vela): add Lottie asset map with 9 states and milestone variants"
```

---

### Task 8: Create/source Lottie animation files

**This is an asset creation task, not a coding task.** The developer needs to create or source Lottie animation files for Vela.

**Files:**
- Create: `assets/vela/lottie/vela-idle.json` (real animation)
- Create: `assets/vela/lottie/vela-bounce-in.json`
- Create: `assets/vela/lottie/vela-attentive.json`
- Create: `assets/vela/lottie/vela-react-dim.json`
- Create: `assets/vela/lottie/vela-lit.json`
- Create: `assets/vela/lottie/vela-celebrate.json`
- Create: `assets/vela/lottie/vela-steady.json`
- Create: `assets/vela/lottie/vela-dim.json`
- Create: `assets/vela/lottie/vela-patient.json`
- Create: `assets/vela/lottie/vela-milestone-30.json`
- Create: `assets/vela/lottie/vela-milestone-90.json`

**Step 1: Source base flame animation**

Go to [lottiefiles.com/free-animations/flame](https://lottiefiles.com/free-animations/flame) and find a flame animation that matches Vela's character (soft, meditative, with eyes). Download as JSON.

Alternatively, use **LottieFiles Creator** (lottiefiles.com/lottie-creator) with prompt: "cute meditative flame character with closed eyes, warm orange amber glow, droplet shape, dark background, looping flicker animation"

**Step 2: Create state variants**

Using Lottielab or LottieFiles Creator, create variants for each state:
- **idle**: Base gentle flicker, slow breathing
- **bounce-in**: Enters with spring bounce, settles to idle
- **attentive**: Slightly larger flame, eyes open/alert
- **react-dim**: Briefly shrinks and dims, returns to idle
- **lit**: Bright glow, confident posture, warm pulse
- **celebrate**: Jump + sparkle particles, bright flash
- **steady**: Consistent warm glow, small orbit spark
- **dim**: Small flame, low opacity, drooping
- **patient**: Neutral, calm, slightly smaller than idle

**Step 3: Verify each animation renders**

Test in Expo Go:
```typescript
import LottieView from "lottie-react-native";
<LottieView
  source={require("./assets/vela/lottie/vela-idle.json")}
  autoPlay
  loop
  style={{ width: 200, height: 300 }}
/>
```

**Step 4: Commit assets**

```bash
git add assets/vela/lottie/
git commit -m "asset(vela): add Lottie animation files for all 9 states + milestones"
```

---

### Task 9: Rewrite Vela.tsx component for Lottie

**Files:**
- Modify: `src/ui/components/Vela.tsx`
- Reference: `src/ui/components/velaAssets.ts` (from Task 7)

**Step 1: Rewrite Vela.tsx**

```typescript
// src/ui/components/Vela.tsx

/**
 * Vela — the meditative flame mascot.
 * Renders Lottie animations with state-based transitions.
 * States: idle, bounce-in, attentive, react-dim, lit, celebrate, steady, dim, patient.
 * Milestone variants: 30-day and 90-day streak override base state appearance.
 */
import { useCallback, useRef } from "react";
import { View, AccessibilityInfo } from "react-native";
import LottieView from "lottie-react-native";
import { getVelaAnimation, isLoopingState } from "./velaAssets";
import type { VelaState } from "../../types";

type VelaProps = {
  state?: VelaState;
  milestone?: number;
  size?: number;
  onAnimationFinish?: () => void;
};

export default function Vela({
  state = "idle",
  milestone = 0,
  size = 120,
  onAnimationFinish,
}: VelaProps) {
  const lottieRef = useRef<LottieView>(null);

  const handleAnimationFinish = useCallback(() => {
    onAnimationFinish?.();
  }, [onAnimationFinish]);

  return (
    <View
      style={{ alignItems: "center", justifyContent: "center" }}
      accessibilityLabel="Vela, your meditation flame"
      accessibilityRole="image"
    >
      <LottieView
        ref={lottieRef}
        source={getVelaAnimation(state, milestone)}
        autoPlay
        loop={isLoopingState(state)}
        onAnimationFinish={handleAnimationFinish}
        style={{ width: size, height: size * 1.5 }}
      />
    </View>
  );
}
```

**Step 2: Verify existing Vela usage still compiles**

Run: `cd /home/taner/dev/projects/unplugged && npx tsc --noEmit`
Expected: No errors (VelaProps API is backward-compatible — `state`, `milestone`, `size` props still exist)

**Step 3: Test in Expo Go**

Run: `cd /home/taner/dev/projects/unplugged && npx expo start --tunnel --clear`
Navigate to home screen — Vela should render with Lottie animation instead of PNG.

**Step 4: Commit**

```bash
git add src/ui/components/Vela.tsx
git commit -m "feat(vela): rewrite component from PNG/reanimated to Lottie animations"
```

---

## Phase O3: Shared UI Components

### Task 10: Create OnboardingProgressBar component

**Files:**
- Create: `src/ui/components/OnboardingProgressBar.tsx`

**Step 1: Implement the component**

```typescript
// src/ui/components/OnboardingProgressBar.tsx

import { View, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { colors } from "@/core/constants/colors";
import { spacing } from "@/core/constants/spacing";
import type { OnboardingStep } from "@/features/onboarding/contracts";
import {
  getOnboardingProgressPercent,
  getProgressSection,
} from "@/features/onboarding/selectors";

type Props = {
  currentStep: OnboardingStep;
};

const SECTIONS = ["about_you", "your_plan", "get_started"] as const;

export default function OnboardingProgressBar({ currentStep }: Props) {
  const percent = getOnboardingProgressPercent(currentStep);

  // Hide on paywall
  if (percent === 0) return null;

  const animatedWidth = useAnimatedStyle(() => ({
    width: `${withTiming(percent * 100, {
      duration: 300,
      easing: Easing.out(Easing.ease),
    })}%`,
  }));

  return (
    <View
      style={styles.container}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent * 100) }}
    >
      <View style={styles.track}>
        <Animated.View style={[styles.fill, animatedWidth]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  track: {
    height: 4,
    backgroundColor: "rgba(245, 242, 237, 0.1)",
    borderRadius: 2,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
});
```

**Step 2: Verify it compiles**

Run: `cd /home/taner/dev/projects/unplugged && npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```bash
git add src/ui/components/OnboardingProgressBar.tsx
git commit -m "feat(ui): add OnboardingProgressBar with animated fill"
```

---

### Task 11: Create SurveyCard component

**Files:**
- Create: `src/ui/components/SurveyCard.tsx`

**Step 1: Implement the component**

```typescript
// src/ui/components/SurveyCard.tsx

import { Pressable, Text, StyleSheet } from "react-native";
import * as Haptics from "expo-haptics";
import { colors } from "@/core/constants/colors";
import { spacing } from "@/core/constants/spacing";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export default function SurveyCard({ label, selected, onPress }: Props) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={[styles.card, selected && styles.selected]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "transparent",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  selected: {
    borderColor: colors.accent,
    backgroundColor: "rgba(91, 181, 162, 0.1)",
  },
  label: {
    fontSize: 17,
    color: colors.text,
    fontWeight: "500",
  },
  selectedLabel: {
    color: colors.accent,
  },
});
```

**Step 2: Commit**

```bash
git add src/ui/components/SurveyCard.tsx
git commit -m "feat(ui): add SurveyCard component for onboarding quiz"
```

---

### Task 12: Create HoldToCommitButton component

**Files:**
- Create: `src/ui/components/HoldToCommitButton.tsx`

**Step 1: Implement the component**

```typescript
// src/ui/components/HoldToCommitButton.tsx

import { useCallback } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  Easing,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { colors } from "@/core/constants/colors";

type Props = {
  onCommit: () => void;
  holdDuration?: number;
};

const RING_SIZE = 100;
const STROKE_WIDTH = 4;

export default function HoldToCommitButton({
  onCommit,
  holdDuration = 2500,
}: Props) {
  const progress = useSharedValue(0);
  const isComplete = useSharedValue(false);

  const triggerCommit = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onCommit();
  }, [onCommit]);

  const longPress = Gesture.LongPress()
    .minDuration(holdDuration)
    .onBegin(() => {
      if (isComplete.value) return;
      progress.value = withTiming(1, {
        duration: holdDuration,
        easing: Easing.linear,
      });
    })
    .onEnd(() => {
      if (isComplete.value) return;
      isComplete.value = true;
      runOnJS(triggerCommit)();
    })
    .onFinalize(() => {
      if (!isComplete.value) {
        progress.value = withTiming(0, { duration: 200 });
      }
    });

  const ringStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(232, 168, 56, ${0.3 + progress.value * 0.7})`,
    borderWidth: STROKE_WIDTH,
    transform: [{ scale: 1 + progress.value * 0.05 }],
  }));

  const fillStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: progress.value }],
  }));

  return (
    <View style={styles.container}>
      <GestureDetector gesture={longPress}>
        <Animated.View
          style={[styles.ring, ringStyle]}
          accessibilityRole="button"
          accessibilityLabel="Hold to commit"
          accessibilityHint="Press and hold for 2 seconds to sign your commitment"
        >
          <Animated.View style={[styles.fill, fillStyle]} />
          <Text style={styles.label}>Hold</Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    borderColor: "rgba(232, 168, 56, 0.3)",
    borderWidth: STROKE_WIDTH,
  },
  fill: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RING_SIZE / 2,
    backgroundColor: "rgba(232, 168, 56, 0.15)",
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.amber,
  },
});
```

**Step 2: Verify it compiles**

Run: `cd /home/taner/dev/projects/unplugged && npx tsc --noEmit`

**Step 3: Commit**

```bash
git add src/ui/components/HoldToCommitButton.tsx
git commit -m "feat(ui): add HoldToCommitButton with ring fill animation"
```

---

### Task 13: Create PricingCard and TrialTimeline components

**Files:**
- Create: `src/ui/components/PricingCard.tsx`
- Create: `src/ui/components/TrialTimeline.tsx`

**Step 1: Implement PricingCard**

```typescript
// src/ui/components/PricingCard.tsx

import { Pressable, View, Text, StyleSheet } from "react-native";
import * as Haptics from "expo-haptics";
import { colors } from "@/core/constants/colors";
import { spacing } from "@/core/constants/spacing";

type Props = {
  plan: "weekly" | "monthly" | "yearly";
  price: string;
  perMonth?: string;
  badge?: string;
  trialLabel?: string;
  selected: boolean;
  onPress: () => void;
};

export default function PricingCard({
  plan,
  price,
  perMonth,
  badge,
  trialLabel,
  selected,
  onPress,
}: Props) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const planLabel =
    plan === "weekly" ? "Weekly" : plan === "monthly" ? "Monthly" : "Yearly";

  return (
    <Pressable
      onPress={handlePress}
      style={[styles.card, selected && styles.selected]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${planLabel} plan, ${price}`}
    >
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
      <Text style={styles.planLabel}>{planLabel}</Text>
      <Text style={[styles.price, selected && styles.selectedPrice]}>
        {price}
      </Text>
      {perMonth ? (
        <Text style={styles.perMonth}>{perMonth}</Text>
      ) : null}
      {trialLabel ? (
        <Text style={styles.trial}>{trialLabel}</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "transparent",
    padding: spacing.md,
    alignItems: "center",
    marginHorizontal: spacing.xs,
  },
  selected: {
    borderColor: colors.accent,
    backgroundColor: "rgba(91, 181, 162, 0.1)",
  },
  badge: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginBottom: spacing.xs,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.background,
    textTransform: "uppercase",
  },
  planLabel: {
    fontSize: 13,
    color: colors.muted,
    fontWeight: "500",
    marginBottom: spacing.xs,
  },
  price: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },
  selectedPrice: {
    color: colors.accent,
  },
  perMonth: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  trial: {
    fontSize: 12,
    color: colors.accent,
    fontWeight: "600",
    marginTop: spacing.xs,
  },
});
```

**Step 2: Implement TrialTimeline**

```typescript
// src/ui/components/TrialTimeline.tsx

import { View, Text, StyleSheet } from "react-native";
import { colors } from "@/core/constants/colors";
import { spacing } from "@/core/constants/spacing";

type TimelineStep = {
  label: string;
  color: string;
};

const STEPS: TimelineStep[] = [
  { label: "Start free", color: colors.accent },
  { label: "We'll remind you", color: colors.amber },
  { label: "First charge", color: colors.muted },
];

export default function TrialTimeline() {
  return (
    <View style={styles.container} accessibilityRole="list">
      <View style={styles.line} />
      {STEPS.map((step, i) => (
        <View key={step.label} style={styles.step}>
          <View style={[styles.dot, { backgroundColor: step.color }]} />
          <Text style={styles.dayLabel}>
            {i === 0 ? "Today" : `Day ${i + 1}`}
          </Text>
          <Text style={[styles.stepLabel, { color: step.color }]}>
            {step.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.md,
    position: "relative",
  },
  line: {
    position: "absolute",
    top: spacing.md + 5,
    left: "15%",
    right: "15%",
    height: 2,
    backgroundColor: "rgba(245, 242, 237, 0.1)",
  },
  step: {
    alignItems: "center",
    flex: 1,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: spacing.xs,
  },
  dayLabel: {
    fontSize: 11,
    color: colors.muted,
    marginBottom: 2,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
});
```

**Step 3: Verify compilation**

Run: `cd /home/taner/dev/projects/unplugged && npx tsc --noEmit`

**Step 4: Commit**

```bash
git add src/ui/components/PricingCard.tsx src/ui/components/TrialTimeline.tsx
git commit -m "feat(ui): add PricingCard and TrialTimeline components for paywall"
```

---

## Phase O4: Onboarding Screens (Survey Section, Screens 1-7)

### Task 14: Update onboarding layout with progress bar

**Files:**
- Modify: `app/(onboarding)/_layout.tsx`

**Step 1: Add progress bar to layout**

The layout needs to render `OnboardingProgressBar` above the Stack navigator. Since expo-router's Stack doesn't easily support persistent UI above screens, the progress bar should be rendered inside each screen instead (via a shared wrapper). Update the layout to pass the current step context.

Alternative approach: each onboarding screen imports `OnboardingProgressBar` directly and passes its own step. This is simpler and avoids context/layout complexity.

**Decision:** Each screen renders its own `<OnboardingProgressBar currentStep="..." />` at the top. The layout stays simple.

Update `app/(onboarding)/_layout.tsx` — add all new screen routes:

```typescript
// app/(onboarding)/_layout.tsx
import { Stack } from "expo-router";
import { colors } from "../../src/core/constants/colors";

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        gestureEnabled: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="welcome" />
      <Stack.Screen name="detox-targets" />
      <Stack.Screen name="time-lost" />
      <Stack.Screen name="life-impact" />
      <Stack.Screen name="prior-attempts" />
      <Stack.Screen name="why" />
      <Stack.Screen name="name" />
      <Stack.Screen name="personal-plan" />
      <Stack.Screen name="science-benefits" />
      <Stack.Screen name="challenge-length" />
      <Stack.Screen name="commitment" />
      <Stack.Screen name="paywall" />
      <Stack.Screen name="dismiss-recovery" />
      <Stack.Screen name="first-pledge" />
      <Stack.Screen name="reminder-time" />
      <Stack.Screen name="complete" />
    </Stack>
  );
}
```

**Step 2: Commit**

```bash
git add app/\(onboarding\)/_layout.tsx
git commit -m "feat(onboarding): update layout with v2 screen routes"
```

---

### Task 15: Rewrite welcome screen (Screen 1)

**Files:**
- Modify: `app/(onboarding)/welcome.tsx`

**Step 1: Rewrite welcome.tsx**

```typescript
// app/(onboarding)/welcome.tsx

import { View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import Vela from "../../src/ui/components/Vela";
import CTAButton from "../../src/ui/components/CTAButton";
import OnboardingProgressBar from "../../src/ui/components/OnboardingProgressBar";
import { trackEvent } from "../../src/core/analytics/tracker";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

export default function WelcomeScreen() {
  const handleGetStarted = () => {
    trackEvent("onboarding_started", { version: 2 });
    router.push("/(onboarding)/detox-targets");
  };

  return (
    <Screen>
      <OnboardingProgressBar currentStep="welcome" />
      <View style={styles.content}>
        <Vela state="bounce-in" size={140} />
        <Text style={styles.title}>Ready to take back{"\n"}your attention?</Text>
        <Text style={styles.subtitle}>
          Thousands of people have already started.{"\n"}You're next.
        </Text>
      </View>
      <CTAButton label="Let's go" onPress={handleGetStarted} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    marginTop: spacing.xl,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 17,
    color: colors.muted,
    textAlign: "center",
    marginTop: spacing.md,
    lineHeight: 24,
  },
});
```

**Step 2: Commit**

```bash
git add app/\(onboarding\)/welcome.tsx
git commit -m "feat(onboarding): rewrite welcome screen with Lottie Vela bounce-in"
```

---

### Task 16: Create detox-targets screen (Screen 2)

**Files:**
- Create: `app/(onboarding)/detox-targets.tsx`

**Step 1: Implement the screen**

```typescript
// app/(onboarding)/detox-targets.tsx

import { useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { router } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import SurveyCard from "../../src/ui/components/SurveyCard";
import CTAButton from "../../src/ui/components/CTAButton";
import OnboardingProgressBar from "../../src/ui/components/OnboardingProgressBar";
import { saveSurveyField } from "../../src/features/onboarding/surveyData";
import { advanceOnboardingStep } from "../../src/features/onboarding/state";
import { trackEvent } from "../../src/core/analytics/tracker";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

const TARGETS = [
  { id: "social_media", label: "Social media (Instagram, TikTok, X)" },
  { id: "shorts_reels", label: "Shorts / Reels" },
  { id: "gaming", label: "Gaming" },
  { id: "news", label: "News / Doomscrolling" },
  { id: "youtube_streaming", label: "YouTube / Streaming" },
  { id: "dating_apps", label: "Dating apps" },
  { id: "all_screens", label: "All screens in general" },
];

export default function DetoxTargetsScreen() {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleTarget = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleNext = async () => {
    const targets = Array.from(selected);
    await saveSurveyField("detoxTargets", targets);
    await advanceOnboardingStep("time_lost");
    trackEvent("onboarding_detox_targets", {
      targets,
      count: targets.length,
    });
    router.push("/(onboarding)/time-lost");
  };

  return (
    <Screen>
      <OnboardingProgressBar currentStep="detox_targets" />
      <Text style={styles.title}>What do you want to{"\n"}unplug from?</Text>
      <Text style={styles.subtitle}>Pick all that apply.</Text>
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {TARGETS.map((t) => (
          <SurveyCard
            key={t.id}
            label={t.label}
            selected={selected.has(t.id)}
            onPress={() => toggleTarget(t.id)}
          />
        ))}
      </ScrollView>
      <CTAButton
        label="Next"
        onPress={handleNext}
        disabled={selected.size === 0}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.3,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 17,
    color: colors.muted,
    marginBottom: spacing.lg,
  },
  list: {
    flex: 1,
    marginBottom: spacing.md,
  },
});
```

**Step 2: Commit**

```bash
git add app/\(onboarding\)/detox-targets.tsx
git commit -m "feat(onboarding): add detox targets survey screen"
```

---

### Task 17: Create time-lost screen (Screen 3)

**Files:**
- Create: `app/(onboarding)/time-lost.tsx`

**Same pattern as detox-targets but single-select.** Cards: "1-2 hours", "2-4 hours", "4-6 hours", "6+ hours — it's bad". Saves `dailyTimeLost`. Tracks `onboarding_time_lost`. Navigates to `life-impact`. Vela reacts subtly (optional — pass `state="react-dim"` on higher selections).

**Step 1: Implement following the same pattern as Task 16 but with single-select logic (one `selected` string instead of Set).**

**Step 2: Commit**

```bash
git add app/\(onboarding\)/time-lost.tsx
git commit -m "feat(onboarding): add time-lost survey screen"
```

---

### Task 18: Create life-impact screen (Screen 4)

**Files:**
- Create: `app/(onboarding)/life-impact.tsx`

**Multi-select, same pattern as detox-targets.** Cards: "I can't focus on what matters", "My sleep is terrible", "I feel anxious or drained", "My relationships suffer", "I'm not reaching my potential", "I waste time I can't get back". Saves `lifeImpacts`. Tracks `onboarding_life_impacts`. Navigates to `prior-attempts`.

**Step 1: Implement following Task 16 pattern.**

**Step 2: Commit**

```bash
git add app/\(onboarding\)/life-impact.tsx
git commit -m "feat(onboarding): add life-impact survey screen"
```

---

### Task 19: Create prior-attempts screen (Screen 5)

**Files:**
- Create: `app/(onboarding)/prior-attempts.tsx`

**Single-select with contextual micro-insight.** Cards: "Yes, many times", "Yes, once or twice", "No, this is my first try". After selection, shows a personalized micro-insight message below the cards (different text per answer). Saves `priorAttempts`. Tracks `onboarding_prior_attempts`. Navigates to `why`.

**Micro-insight copy:**
- "many" → "Most people try 3+ times before finding something that sticks. Unplugged is designed to be different."
- "once" → "Starting again takes courage. This time, you'll have Vela by your side."
- "first" → "You're ahead of most people. Starting is the hardest part."

**Step 1: Implement following Task 17 pattern (single-select) with additional micro-insight Text component that appears on selection.**

**Step 2: Commit**

```bash
git add app/\(onboarding\)/prior-attempts.tsx
git commit -m "feat(onboarding): add prior-attempts screen with micro-insights"
```

---

### Task 20: Rewrite why screen (Screen 6) and name screen (Screen 7)

**Files:**
- Modify: `app/(onboarding)/why.tsx`
- Modify: `app/(onboarding)/name.tsx`

**Step 1: Update why.tsx**

- Change title to "What does success look like for you?"
- Add subtitle: "This becomes your daily reminder."
- Add `<OnboardingProgressBar currentStep="why" />`
- Navigation: change `router.push` target from `name` to `/(onboarding)/name`
- Add `trackEvent("onboarding_why_set", { source })` call
- Keep existing preset options + custom input logic

**Step 2: Update name.tsx**

- Change title to "What should Vela call you?"
- Add `<OnboardingProgressBar currentStep="name" />`
- Navigation: change target to `/(onboarding)/personal-plan`
- Add `trackEvent("onboarding_name_set", { provided })` call
- Keep existing skip logic

**Step 3: Commit**

```bash
git add app/\(onboarding\)/why.tsx app/\(onboarding\)/name.tsx
git commit -m "feat(onboarding): update why and name screens for v2 flow"
```

---

## Phase O5: Onboarding Screens (Value + Commitment, Screens 8-11)

### Task 21: Create personal-plan screen (Screen 8)

**Files:**
- Create: `app/(onboarding)/personal-plan.tsx`

**Step 1: Implement**

Loads survey data from storage via `getSurveyData()`. Displays three cards:
1. "Detoxing from: [formatted targets]" using `getFormattedDetoxTargets()`
2. "Your why: [whyShort]" from user profile
3. "Reclaim [dailyTimeLost] every day"

Plus micro-stat: "People who set a clear intention are 2.5x more likely to maintain their streak."

Vela in "lit" state. Navigates to `science-benefits`.

**Step 2: Commit**

```bash
git add app/\(onboarding\)/personal-plan.tsx
git commit -m "feat(onboarding): add personalized plan summary screen"
```

---

### Task 22: Create science-benefits screen (Screen 9)

**Files:**
- Create: `app/(onboarding)/science-benefits.tsx`

**Step 1: Implement**

Three evidence cards with subtle icons. All copy must be hedged ("has been shown to", "can improve"). Include code comments with source citations. Title: "The science is clear". Navigates to `challenge-length`.

**NOTE:** Run `npm run check:copy` after implementing to verify science claims pass guardrails.

**Step 2: Commit**

```bash
git add app/\(onboarding\)/science-benefits.tsx
git commit -m "feat(onboarding): add science benefits screen with cited claims"
```

---

### Task 23: Create challenge-length screen (Screen 10)

**Files:**
- Create: `app/(onboarding)/challenge-length.tsx`

**Step 1: Implement**

Single-select: "7 days — starter", "14 days — committed", "30 days — all in". Title: "How long do you want to go?" Subtitle: "Pick a challenge length. Each day you keep your pledge, your streak grows." Saves `targetStreakDays`. Tracks `onboarding_challenge_set`. Navigates to `commitment`.

**Step 2: Commit**

```bash
git add app/\(onboarding\)/challenge-length.tsx
git commit -m "feat(onboarding): add challenge length selection screen"
```

---

### Task 24: Create commitment screen (Screen 11)

**Files:**
- Create: `app/(onboarding)/commitment.tsx`

**Step 1: Implement**

Loads `firstName` and `targetStreakDays` from storage. Displays commitment statement: "I, [Name], commit to [days] days of choosing presence over scrolling." (Without name if skipped.) Renders `HoldToCommitButton`. On commit:
1. Vela plays "celebrate" animation
2. Haptic success feedback
3. Save `commitmentMade: true` and `commitmentText` to profile
4. Track `onboarding_commitment_signed`
5. 1.5s delay → navigate to `paywall`

**Step 2: Commit**

```bash
git add app/\(onboarding\)/commitment.tsx
git commit -m "feat(onboarding): add commitment screen with hold-to-sign"
```

---

## Phase O6: RevenueCat + Paywall

### Task 25: Install RevenueCat and create client wrapper

**Files:**
- Modify: `package.json`
- Create: `src/core/revenuecat/client.ts`
- Create: `src/core/revenuecat/entitlements.ts`
- Test: `tests/core/revenuecat/entitlements.test.ts`
- Create: `tests/__mocks__/react-native-purchases.ts`

**Step 1: Install RevenueCat**

Run: `cd /home/taner/dev/projects/unplugged && npm install react-native-purchases -- --legacy-peer-deps`

**Step 2: Create Jest mock**

```typescript
// tests/__mocks__/react-native-purchases.ts
export default {
  configure: jest.fn(),
  getOfferings: jest.fn(),
  getCustomerInfo: jest.fn(),
  purchasePackage: jest.fn(),
  restorePurchases: jest.fn(),
};
export const LOG_LEVEL = { DEBUG: "DEBUG", INFO: "INFO" };
```

Add to `jest.config.js` moduleNameMapper:
```javascript
"^react-native-purchases$": "<rootDir>/tests/__mocks__/react-native-purchases.ts",
```

**Step 3: Write failing tests for entitlements**

```typescript
// tests/core/revenuecat/entitlements.test.ts

import { getPremiumStatus, isPremiumUnlocked } from "@/core/revenuecat/entitlements";

const mockStore: Record<string, string> = {};
jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn((key: string) => Promise.resolve(mockStore[key] ?? null)),
  setItem: jest.fn((key: string, value: string) => {
    mockStore[key] = value;
    return Promise.resolve();
  }),
}));

beforeEach(() => {
  Object.keys(mockStore).forEach((k) => delete mockStore[k]);
});

describe("getPremiumStatus", () => {
  it("returns 'free' when no cache exists", async () => {
    const status = await getPremiumStatus();
    expect(status.status).toBe("free");
    expect(status.isPremiumUnlocked).toBe(false);
  });
});

describe("isPremiumUnlocked", () => {
  it("returns false for free status", async () => {
    expect(await isPremiumUnlocked()).toBe(false);
  });
});
```

**Step 4: Implement client.ts and entitlements.ts**

```typescript
// src/core/revenuecat/client.ts
import Purchases from "react-native-purchases";
import { Platform } from "react-native";

const API_KEY_IOS = ""; // Set in environment/config before launch
const API_KEY_ANDROID = "";

export async function initializeRevenueCat(): Promise<void> {
  if (Platform.OS === "web") return;
  const apiKey = Platform.OS === "ios" ? API_KEY_IOS : API_KEY_ANDROID;
  if (!apiKey) return; // Skip in development
  await Purchases.configure({ apiKey });
}
```

```typescript
// src/core/revenuecat/entitlements.ts
import { getItem, setItem } from "@/core/storage/storage";
import { STORAGE_KEYS } from "@/core/storage/keys";
import type { PremiumEntitlementSnapshot } from "@/features/premium/contracts";

const DEFAULT_SNAPSHOT: PremiumEntitlementSnapshot = {
  status: "free",
  isPremiumUnlocked: false,
  source: "default",
  updatedAtISO: new Date().toISOString(),
};

export async function getPremiumStatus(): Promise<PremiumEntitlementSnapshot> {
  return getItem(STORAGE_KEYS.PREMIUM_CACHE, DEFAULT_SNAPSHOT);
}

export async function isPremiumUnlocked(): Promise<boolean> {
  const snapshot = await getPremiumStatus();
  return snapshot.isPremiumUnlocked;
}

export async function cachePremiumStatus(
  snapshot: PremiumEntitlementSnapshot,
): Promise<void> {
  await setItem(STORAGE_KEYS.PREMIUM_CACHE, snapshot);
}
```

**Step 5: Run tests**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/core/revenuecat/ --no-coverage`
Expected: PASS

**Step 6: Commit**

```bash
git add package.json package-lock.json src/core/revenuecat/ tests/core/revenuecat/ tests/__mocks__/react-native-purchases.ts jest.config.js
git commit -m "feat(premium): install RevenueCat, add client wrapper and entitlements"
```

---

### Task 26: Create paywall screen (Screen 12a)

**Files:**
- Create: `app/(onboarding)/paywall.tsx`

**Step 1: Implement paywall screen**

Layout (top to bottom):
1. Vela "lit" state (Lottie, looping)
2. Headline: "[Name], your plan is ready"
3. 3 identity-based benefit bullets
4. TrialTimeline component
5. 3 PricingCard components (weekly $4.99, monthly $7.99, yearly $49.99)
6. Anchor line: "Less than a streaming subscription..."
7. CTA: "Start Free Trial" / "Subscribe"
8. "Not now" text button → navigate to `dismiss-recovery`

State: `selectedPlan` (default "yearly"). On CTA press:
- If RevenueCat configured: trigger purchase flow
- Track `paywall_shown`, `paywall_plan_selected`
- On purchase success: advance step, navigate to `first-pledge`
- On "Not now": track `paywall_dismissed`, navigate to `dismiss-recovery`

**NOTE:** RevenueCat purchase logic can be stubbed initially (just advance step and navigate). Real purchase wiring happens when API keys are configured.

**Step 2: Commit**

```bash
git add app/\(onboarding\)/paywall.tsx
git commit -m "feat(onboarding): add paywall screen with 3-tier pricing"
```

---

### Task 27: Create dismiss-recovery screen (Screen 12b)

**Files:**
- Create: `app/(onboarding)/dismiss-recovery.tsx`

**Step 1: Implement**

Vela "patient" state. Title: "No pressure, [Name]." Body: explains free features over 3 days. Two buttons:
- "Start Free Trial" (accent) → same purchase flow as paywall
- "Continue for Free" (muted) → set `paywallResult: "dismissed"`, advance to `first-pledge`

Tracks `paywall_recovery_shown`, `paywall_recovery_converted` or `paywall_recovery_dismissed`.

**Step 2: Commit**

```bash
git add app/\(onboarding\)/dismiss-recovery.tsx
git commit -m "feat(onboarding): add dismiss recovery screen with free path"
```

---

## Phase O7: Post-Paywall Screens (13-15)

### Task 28: Rewrite first-pledge screen (Screen 13)

**Files:**
- Modify: `app/(onboarding)/first-pledge.tsx`

**Step 1: Update first-pledge.tsx**

- Add `<OnboardingProgressBar currentStep="first_pledge" />`
- Replace Vela PNG references with Lottie: `state="idle"` → on press `state="lit"`
- Keep existing `takePledge()` call and haptic feedback
- Change navigation target to `/(onboarding)/reminder-time`
- Keep all existing pledge selection logic

**Step 2: Commit**

```bash
git add app/\(onboarding\)/first-pledge.tsx
git commit -m "feat(onboarding): update first-pledge for v2 flow with Lottie"
```

---

### Task 29: Rewrite reminder-time screen (Screen 14)

**Files:**
- Modify: `app/(onboarding)/reminder-time.tsx`

**Step 1: Update reminder-time.tsx**

- Add `<OnboardingProgressBar currentStep="reminder_time" />`
- Expand time picker from 4 options (7-10 PM) to 8 options (7 PM - 2 AM)
- Add pre-permission context text above time picker:
  - "A gentle evening nudge helps you reflect on your day."
  - "People with reminders keep their streak 3x longer."
- Change navigation target to `/(onboarding)/complete`
- Keep existing permission handling logic (CRITICAL: never auto-request)

**Step 2: Commit**

```bash
git add app/\(onboarding\)/reminder-time.tsx
git commit -m "feat(onboarding): expand time picker to 7PM-2AM with pre-permission context"
```

---

### Task 30: Rewrite complete screen (Screen 15)

**Files:**
- Modify: `app/(onboarding)/complete.tsx`

**Step 1: Update complete.tsx**

- Add `<OnboardingProgressBar currentStep="complete" />` (shows 100%)
- Replace Vela with "celebrate" Lottie state
- Keep existing completion logic (marks onboarding done, navigates to home)
- Track `onboarding_completed` with `{ version: 2, subscribed }` properties

**Step 2: Commit**

```bash
git add app/\(onboarding\)/complete.tsx
git commit -m "feat(onboarding): update complete screen with Lottie celebration"
```

---

## Phase O8: Integration & Polish

### Task 31: Update app entry point for v2 onboarding

**Files:**
- Modify: `app/index.tsx`

**Step 1: Verify entry point still works**

The entry point should already handle the onboarding flow correctly — it checks `isOnboardingComplete()` and routes accordingly. The new step order doesn't change entry logic. Verify:
- New users go to `/(onboarding)/welcome` (unchanged)
- Existing completed users go to `/(main)/home` (unchanged)
- Users mid-v1-onboarding: need migration logic (see Task 32)

**Step 2: Commit only if changes needed**

---

### Task 32: Add onboarding v1 → v2 migration

**Files:**
- Modify: `src/features/onboarding/state.ts`
- Test: `tests/features/onboarding/onboardingState.test.ts`

**Step 1: Write failing test**

```typescript
describe("v1 to v2 migration", () => {
  it("preserves completed status for v1 users", async () => {
    // Simulate v1 completed state
    mockStore[STORAGE_KEYS.ONBOARDING_STATE] = JSON.stringify({
      currentStep: "complete",
      completed: true,
      whySet: true,
      firstPledgeTaken: true,
      reminderTimeSet: true,
    });

    const progress = await getOnboardingProgress();
    expect(progress.completed).toBe(true);
    // New fields should have defaults
    expect(progress.detoxTargetsSet).toBe(false);
    expect(progress.paywallSeen).toBe(false);
    expect(progress.paywallResult).toBeNull();
  });

  it("resets in-progress v1 users to welcome", async () => {
    // Simulate v1 user on "name" step (which still exists in v2)
    mockStore[STORAGE_KEYS.ONBOARDING_STATE] = JSON.stringify({
      currentStep: "name",
      completed: false,
      whySet: true,
      firstPledgeTaken: false,
      reminderTimeSet: false,
    });

    const progress = await getOnboardingProgress();
    // In-progress v1 users restart v2 onboarding
    expect(progress.currentStep).toBe("welcome");
    expect(progress.whySet).toBe(false);
  });
});
```

**Step 2: Implement migration in getOnboardingProgress**

When loading from storage, detect v1 state (missing new fields). If `completed: true`, preserve and add defaults for new fields. If `completed: false`, reset to v2 welcome (re-onboard with new flow).

**Step 3: Run tests**

Run: `cd /home/taner/dev/projects/unplugged && npx jest tests/features/onboarding/ --no-coverage`
Expected: ALL PASS

**Step 4: Commit**

```bash
git add src/features/onboarding/state.ts tests/features/onboarding/onboardingState.test.ts
git commit -m "feat(onboarding): add v1→v2 migration for existing users"
```

---

### Task 33: Run full test suite and typecheck

**Step 1: Run typecheck**

Run: `cd /home/taner/dev/projects/unplugged && npx tsc --noEmit`
Expected: No errors

**Step 2: Run full test suite**

Run: `cd /home/taner/dev/projects/unplugged && npx jest --no-coverage`
Expected: All tests pass (existing 480 + new tests)

**Step 3: Run linter**

Run: `cd /home/taner/dev/projects/unplugged && npx eslint app/ src/ --max-warnings=0`
Expected: No errors

**Step 4: Run copy checker**

Run: `cd /home/taner/dev/projects/unplugged && npm run check:copy`
Expected: No science copy violations

**Step 5: Fix any issues found, then commit**

```bash
git add -A
git commit -m "chore: fix typecheck, lint, and test issues from onboarding v2"
```

---

### Task 34: Manual Expo Go integration test

**Step 1: Start Expo**

Run: `cd /home/taner/dev/projects/unplugged && npx expo start --tunnel --clear`

**Step 2: Test full onboarding flow**

Walk through all 15 screens on device:
1. Welcome → Vela bounces in, "Let's go" works
2. Detox targets → multi-select works, "Next" enables after selection
3. Time lost → single-select works
4. Life impact → multi-select works
5. Prior attempts → micro-insight appears on selection
6. Your why → preset + custom input works
7. Your name → optional skip works
8. Personal plan → shows survey data correctly
9. Science benefits → three evidence cards display
10. Challenge length → single-select works
11. Commitment → hold-to-commit fills ring, Vela celebrates
12. Paywall → three pricing tiers display, "Not now" works
12b. Dismiss recovery → "Continue for Free" works
13. First pledge → "Light Vela" triggers animation
14. Evening ritual → 8 time options (7PM-2AM) display
15. You're ready → celebration, enters main app

**Step 3: Verify resume capability**

Force-close app at screen 5. Reopen. Should resume at screen 5.

**Step 4: Commit any fixes**

---

### Task 35: Final cleanup commit

**Step 1: Remove any unused v1 onboarding code**

Check for any dead imports, unused v1 step constants, or orphaned files.

**Step 2: Update the main design doc**

Add a note to `docs/plans/2026-02-21-unplugged-app-design.md` referencing the new onboarding overhaul design doc.

**Step 3: Final commit**

```bash
git add -A
git commit -m "chore: cleanup v1 onboarding remnants, update design doc references"
```

---

## Summary

| Phase | Tasks | New Files | Modified Files | Tests |
|-------|-------|-----------|---------------|-------|
| O1: Foundation | 1-5 | 2 | 5 | ~30 |
| O2: Lottie | 6-9 | 4 + assets | 3 | ~15 |
| O3: UI Components | 10-13 | 5 | 0 | 0 (UI) |
| O4: Survey Screens | 14-20 | 5 | 3 | 0 (UI) |
| O5: Value + Commitment | 21-24 | 4 | 0 | 0 (UI) |
| O6: RevenueCat + Paywall | 25-27 | 5 | 2 | ~5 |
| O7: Post-Paywall | 28-30 | 0 | 3 | 0 (UI) |
| O8: Integration | 31-35 | 0 | 2 | ~5 |
| **Total** | **35** | **~25** | **~18** | **~55** |

### Dependency graph

```
O1 (types, state, selectors, survey, analytics)
 ├── O2 (Lottie install, assets, Vela rewrite)
 │    └── O4 (survey screens use Vela)
 │         └── O5 (value + commitment screens)
 │              └── O6 (RevenueCat + paywall)
 │                   └── O7 (post-paywall screens)
 │                        └── O8 (integration)
 └── O3 (shared UI components)
      └── O4 (screens use SurveyCard, ProgressBar)
```

O1 and O3 can run in parallel. Everything else is sequential.
