# Unplugged iOS App — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a production-ready Expo iOS app — dopamine detox streak tracker with Vela mascot, pledge/check-in loop, progressive setup, premium via RevenueCat, and native Swift WidgetKit widgets.

**Architecture:** Local-first (AsyncStorage), no auth, Supabase analytics-only (insert-only RLS), RevenueCat for subscriptions, native Swift WidgetKit extension sharing data via App Groups. Pure-function domain layer tested exhaustively before any UI.

**Tech Stack:** Expo (React Native) + TypeScript strict + Expo Router + react-native-reanimated + expo-notifications + expo-haptics + RevenueCat + Supabase + Swift WidgetKit

**Design doc:** `docs/plans/2026-02-21-unplugged-app-design.md` (2,099 lines — the single source of truth for all product decisions)

---

## Execution Rules

### Sequencing

```
A1.1 → A1.2 → A1.3 (sequential — each builds on prior)
A2.1 → A2.2, A2.3 (A2.2 and A2.3 can parallelize after A2.1)
B1.1 → B1.2 → B1.3 (sequential)
B2.1 → B2.2 → B2.3 (sequential)
C1.1 → C1.2 → C1.3 (sequential)
D1.1 → D1.2 (sequential)
D2.1 → D2.2 → D2.3 (sequential)
I1.1 → I1.2 → I2.1 → I2.2 (sequential — premium before widgets)
J1.1 → J1.2 → J2.1 → J2.2 → J2.3 (sequential)
```

### Parallelization (after Phase D is stable)

These can run in parallel once D2.3 is merged:
- **E track** (Milestones): E1.1 → E1.2 → E1.3
- **F track** (Progressive Setup): F1.1 → F1.2
- **G track** (Focus Blocks): G1.1 → G1.2 → G1.3
- **H track** (Analytics): H1.1 → H1.2 → H2.1 → H2.2
- **K track** (Insights): K1.1 → K1.2 → K2.1
- **L track** (Settings): L1.1 → L1.2 → L1.3

### Hard Dependencies (Never Skip)

- **No UI before B1.1 + B1.2** (streak machine must exist)
- **No widget work before I1.2 + J1.2** (premium gating + payload bridge)
- **No paywall before D2.2** (user must experience core loop first)
- **No progressive setup before D2.x + E1.x** (needs streak data)

### PR Rules

- 1 ticket = 1 PR
- No mega commits
- Every PR: TypeScript passes, lint passes, tests added, no unapproved deps, analytics events wired (if user-facing), premium gating respected
- Use the PR Review Checklist in design doc Appendix

### AI Guardrails (Non-Negotiable)

1. Do not invent APIs — use only package.json versions and `/docs/vendor` docs
2. Do not change product decisions from design doc
3. Do not add packages without approval
4. Do not weaken privacy
5. Do not add medical claims
6. Do not refactor unrelated files
7. Do not touch native iOS widget files unless task explicitly says so
8. Do not store sensitive data in AsyncStorage
9. Do not use Supabase service_role in mobile app
10. Do not show paywall in onboarding

### Bootstrap Header (Paste Before Every Ticket)

```text
You are implementing a production mobile app module in a strict codebase.

You MUST follow:
1) /docs/implementation-rules.md
2) /docs/registry.md
3) /docs/sources.lock.json
4) /docs/vendor/* relevant docs
5) Existing code patterns in this repo

Hard rules:
- Do not invent APIs
- Do not add dependencies
- Do not change product decisions
- Do not weaken privacy
- Do not add unverified science claims
- Do not refactor unrelated files
- If docs are unclear, output BLOCKER (do not guess)

Output format (mandatory):
1) Plan
2) Files to change
3) Code patch / file contents
4) Why this matches docs
5) Tests added/updated
6) Manual QA checklist
7) Risks / follow-ups
```

### Senior-Dev Review Protocol

After every ticket, review the output using the **Senior Review Checklist** listed under each task. Reject if any checklist item fails. The full paste-ready Claude prompts for each ticket are in **Appendix B** at the bottom of this document.

### Batch Watchouts (High-Risk Tickets)

**Phase A-B (Tickets 1-13):**
- **Ticket 7 (B1.1 Streak Machine):** Must be truly pure. Reject if business rules buried in tests only.
- **Ticket 12 (B2.2 Scheduler):** Duplicate notifications if not idempotent — reject.
- **Ticket 15 (C1.3 Permission):** Accidental first-launch prompt — reject immediately.

**Phase D (Tickets 16-20):**
- **Ticket 19 (D2.2 Check-in wiring):** Broken streaks from mixed timing/business logic — reject.
- **Ticket 20 (D2.3 Retro prompt):** Sloppy eligibility creates annoying nag behavior — reject.

**Phase E-H (Tickets 21-30):**
- **Ticket 24 (F1.1 Progressive Setup):** AI may create hardcoded if/else spaghetti — reject. Must be data-driven.
- **Ticket 27 (G1.2 Focus Timer):** AI often builds timers that break on backgrounding — reject if only `setInterval`, must use timestamp recovery.
- **Tickets 28-29 (Analytics):** Raw event strings scattered outside catalog — reject.
- **Ticket 30 (H2.1 Supabase):** `service_role` key or read access appears — reject immediately.

**Phase I-J (Tickets 31-40):**
- **Ticket 31 (H2.2 Flush):** Concurrent flush races with no lock/mutex — reject.
- **Ticket 32 (I1.1 RevenueCat):** SDK exposed directly to UI — reject.
- **Ticket 34 (I2.1 Paywall triggers):** Triggers in onboarding or after "Not really" — reject immediately.
- **Ticket 35 (I2.2 Paywall screen):** "Continue free" buried or fake urgency — reject.
- **Tickets 37-40 (Widgets):** Hardcoded App Group IDs, manual Xcode edits, business logic in widget, no defensive payload decoding — reject any of these.

**Phase K-N (Tickets 41-50):**
- **Tickets 41-42 (Insights):** Overclaiming from tiny datasets — reject fake precision.
- **Ticket 43 (Why editor):** Duplicate `whyShort` logic — reject unless one canonical formatter.
- **Ticket 45 (Settings wiring):** Overpromising data deletion — reject. Local delete = local data only.
- **Tickets 46-47 (Accessibility + Motion):** Must be real implementation, not docs-only TODOs.
- **Ticket 48 (Debug tools):** Debug UI leaking into production — reject if prod gating is weak.
- **Tickets 49-50 (Release/App Store):** Generic templates that don't match actual app — reject.

---

## Phase A — Foundations

---

### Task 1: A1.1 — Initialize repo + baseline tooling

> **Claude prompt:** See Appendix B, Ticket 1

**Senior Review:** Did AI sneak in extra libraries? Is `strict: true` enabled? Did it scaffold too much fake code? (reject if yes)

**Files:**
- Create: `unplugged/app/_layout.tsx`
- Create: `unplugged/app/index.tsx`
- Create: `unplugged/src/` (folder structure per design doc Section 9)
- Create: `unplugged/tsconfig.json`
- Create: `unplugged/app.config.ts`
- Create: `unplugged/eas.json`
- Create: `unplugged/package.json`
- Create: `unplugged/eslint.config.js`

**Step 1: Create Expo app with TypeScript template**

```bash
npx create-expo-app@latest unplugged --template blank-typescript
cd unplugged
```

**Step 2: Enable TypeScript strict mode**

In `tsconfig.json`, set:
```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

**Step 3: Install core dependencies**

```bash
npx expo install expo-router expo-haptics expo-notifications expo-localization expo-sharing @react-native-async-storage/async-storage react-native-reanimated expo-secure-store
```

**Step 4: Create folder structure**

Create all directories from design doc Section 9:
```
src/core/constants/
src/core/storage/
src/core/analytics/
src/core/notifications/
src/core/localization/
src/core/navigation/
src/core/revenuecat/
src/core/widget/
src/core/errors/
src/core/featureFlags/
src/features/onboarding/
src/features/pledge/
src/features/why/
src/features/focus/
src/features/progressiveSetup/
src/features/milestones/
src/features/premium/
src/features/settings/
src/ui/components/
src/ui/animations/
src/ui/theme/
src/types/
src/utils/
tests/unit/
tests/integration/
tests/e2e/maestro/
docs/vendor/
native/widget-extension-template/
native/ios-bridge/
plugins/
scripts/
supabase/migrations/
```

**Step 5: Configure Expo Router in app.config.ts**

```typescript
import { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Unplugged",
  slug: "unplugged",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  scheme: "unplugged",
  userInterfaceStyle: "dark",
  splash: {
    backgroundColor: "#0f0f0f",
  },
  ios: {
    supportsTablet: false,
    bundleIdentifier: "com.unplugged.app",
  },
  plugins: ["expo-router"],
};

export default config;
```

**Step 6: Configure EAS**

```bash
npx eas-cli@latest init
```

Write `eas.json`:
```json
{
  "cli": { "version": ">= 5.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {}
  }
}
```

**Step 7: Verify app boots**

```bash
npx expo start --ios
```

Expected: Expo app launches on iOS simulator with no errors.

**Step 8: Commit**

```bash
git init && git add -A && git commit -m "feat(A1.1): initialize Expo + TS repo with folder structure"
```

---

### Task 2: A1.2 — Docs registry + sources lock

> **Claude prompt:** See Appendix B, Ticket 2

**Senior Review:** Are the rules strict enough? Did AI include BLOCKER behavior explicitly? Is the claims register practical (approved/disallowed wording, not vague)?

**Additional files from prompt pack:**
- Create: `docs/registry.md` (human-readable framework/service registry)
- Create: `src/utils/json.ts` (shared safe parse/stringify helpers)

**Files:**
- Create: `docs/implementation-rules.md`
- Create: `docs/sources.lock.json`
- Create: `docs/copy-claims-register.md`
- Create: `docs/event-taxonomy.md`
- Create: `docs/streak-machine-spec.md`
- Create: `scripts/verify-doc-versions.mjs`

**Step 1: Write implementation-rules.md**

Copy the 10 non-negotiable rules from design doc Section 15. Include the output format requirement (Plan → Files → Patch → Why → Tests → QA → Risks).

**Step 2: Write sources.lock.json**

```json
{
  "sources": [
    {
      "name": "expo-router",
      "version": "check package.json",
      "docsUrl": "https://docs.expo.dev/router/introduction/",
      "retrievedDate": "2026-02-21",
      "scope": "File-based routing, layouts, deep links"
    },
    {
      "name": "expo-notifications",
      "version": "check package.json",
      "docsUrl": "https://docs.expo.dev/versions/latest/sdk/notifications/",
      "retrievedDate": "2026-02-21",
      "scope": "Local notifications, scheduling, permissions"
    },
    {
      "name": "@react-native-async-storage/async-storage",
      "version": "check package.json",
      "docsUrl": "https://react-native-async-storage.github.io/async-storage/",
      "retrievedDate": "2026-02-21",
      "scope": "Non-sensitive local key-value storage"
    },
    {
      "name": "react-native-reanimated",
      "version": "check package.json",
      "docsUrl": "https://docs.swmansion.com/react-native-reanimated/",
      "retrievedDate": "2026-02-21",
      "scope": "Vela animations, micro-interactions"
    },
    {
      "name": "react-native-purchases",
      "version": "TBD",
      "docsUrl": "https://docs.revenuecat.com/docs/reactnative",
      "retrievedDate": "2026-02-21",
      "scope": "Subscription management, entitlements"
    },
    {
      "name": "@supabase/supabase-js",
      "version": "TBD",
      "docsUrl": "https://supabase.com/docs/reference/javascript/",
      "retrievedDate": "2026-02-21",
      "scope": "Analytics insert-only, feedback table"
    }
  ]
}
```

**Step 3: Write copy-claims-register.md**

Include approved claims (Gloria Mark ~23 min, ultradian ~90 min, implementation intentions) and disallowed claims (Harvard goals myth, absolute dopamine reset timelines, medical guarantees) from design doc Section 16.

**Step 4: Write event-taxonomy.md**

List all events from design doc Section 12 with typed payload shapes.

**Step 5: Write streak-machine-spec.md**

Document the StreakState type, daily states, transition rules, grace window, retro check-in, and freeze tokens from design doc Section 10.

**Step 6: Write verify-doc-versions.mjs**

```javascript
#!/usr/bin/env node
import { readFileSync } from "fs";

const lock = JSON.parse(readFileSync("docs/sources.lock.json", "utf-8"));

for (const source of lock.sources) {
  const required = ["name", "version", "docsUrl", "retrievedDate", "scope"];
  for (const field of required) {
    if (!source[field]) {
      console.error(`Missing ${field} in source: ${source.name}`);
      process.exit(1);
    }
  }
}

console.log(`All ${lock.sources.length} sources validated.`);
```

**Step 7: Run validation**

```bash
node scripts/verify-doc-versions.mjs
```

Expected: "All 6 sources validated."

**Step 8: Commit**

```bash
git add docs/ scripts/verify-doc-versions.mjs && git commit -m "feat(A1.2): add docs registry, sources lock, copy claims, event taxonomy"
```

---

### Task 3: A1.3 — CI pipeline baseline

> **Claude prompt:** See Appendix B, Ticket 3

**Senior Review:** Does CI fail on real errors? Did AI overcomplicate with dependencies? Is the checker actually enforced in CI?

**Files:**
- Create: `.github/workflows/ci.yml`
- Create: `scripts/check-copy-claims.mjs`

**Step 1: Write check-copy-claims.mjs**

Script that greps user-facing copy files (`src/core/constants/`, `src/core/notifications/copy.ts`) for disallowed phrases from copy-claims-register.md. Exits with error code if found.

**Step 2: Write ci.yml**

```yaml
name: CI
on: [pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npx eslint .
      - run: npm test
      - run: node scripts/check-copy-claims.mjs
      - run: node scripts/verify-doc-versions.mjs
```

**Step 3: Add a test fixture for copy claims checker**

Create a test file with a banned phrase, verify the script catches it, then remove it.

**Step 4: Commit**

```bash
git add .github/ scripts/check-copy-claims.mjs && git commit -m "feat(A1.3): add CI pipeline with typecheck, lint, test, copy claims"
```

---

### Task 4: A2.1 — Domain types + contracts

> **Claude prompt:** See Appendix B, Ticket 4

**Senior Review:** Any `any`/loose types? (reject) Are unions explicit and useful? Did AI accidentally add runtime code? (reject)

**Additional types from prompt pack (not in original plan):**
- `DailyCheckinRecord` with: localDateKey, pledgeText, pledgedAtISO?, checkinStatus, checkinAtISO?, triggerCategory?, reflectionNote?, streakAfterCheckin?
- `ProgressiveSetupPrompt` with: id, type, priority, title/body, ctaLabel, premiumRelated, snoozable, dismissible
- `UserProfileLocal` with: timezone, analyticsOptIn, createdAt, onboardingCompleted
- `StreakState` should also include: `bestStreak`
- Add `src/types/index.ts` barrel export

**Files:**
- Create: `src/types/domain.ts`
- Create: `src/types/premium.ts`
- Create: `src/types/widget.ts`
- Create: `src/types/analytics.ts`
- Create: `src/features/pledge/contracts.ts`
- Create: `src/features/onboarding/contracts.ts`
- Create: `src/features/why/contracts.ts`
- Create: `src/features/focus/contracts.ts`
- Create: `src/features/progressiveSetup/contracts.ts`
- Create: `src/features/milestones/contracts.ts`
- Create: `src/features/premium/contracts.ts`
- Create: `src/features/settings/contracts.ts`

**Step 1: Write the failing test**

```typescript
// tests/unit/domainTypes.test.ts
import { StreakState } from "../../src/types/domain";

describe("domain types", () => {
  it("should compile StreakState correctly", () => {
    const state: StreakState = {
      streakCount: 0,
      todayStatus: "unpledged",
      freezeTokensRemaining: 0,
      version: 1,
    };
    expect(state.streakCount).toBe(0);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npx jest tests/unit/domainTypes.test.ts
```

Expected: FAIL — module not found.

**Step 3: Write domain types**

`src/types/domain.ts`:
```typescript
export type DailyStatus = "unpledged" | "pledged" | "checked_yes" | "checked_no";

export type StreakState = {
  streakCount: number;
  lastPledgeLocalDate?: string;
  lastCheckinLocalDate?: string;
  todayStatus: DailyStatus;
  freezeTokensRemaining: number;
  pendingRetroCheckinForDate?: string;
  graceWindowEndsAtISO?: string;
  version: 1;
};

export type UserProfile = {
  anonymousId: string;
  firstName?: string;
  whyPrimary?: string;
  whyShort?: string; // max 42 chars, widget-safe
};

export type OnboardingProgress = {
  currentStep: number;
  completed: boolean;
  whySet: boolean;
  firstPledgeTaken: boolean;
  reminderTimeSet: boolean;
};

export type FocusSession = {
  id: string;
  presetMinutes: number;
  startedAtISO: string;
  endedAtISO?: string;
  status: "active" | "paused" | "completed" | "cancelled";
  interruptionCount: number;
};
```

`src/types/premium.ts`:
```typescript
export type PremiumStatus = "free" | "trial" | "active" | "expired";

export type Entitlement = {
  status: PremiumStatus;
  expiresAtISO?: string;
  trialEndsAtISO?: string;
};
```

`src/types/widget.ts`:
```typescript
export type VelaState = "idle" | "lit" | "steady" | "dim";

export type WidgetPayloadV1 = {
  version: 1;
  updatedAtISO: string;
  premiumUnlocked: boolean;
  firstName?: string;
  whyShort?: string;
  velaState: VelaState;
  streakCount: number;
  pledgedToday: boolean;
  nextMilestone: number;
  currentPhaseLabel?: string;
};
```

Write all feature contracts files as typed interfaces (function signatures, no implementation).

**Step 4: Run test to verify it passes**

```bash
npx jest tests/unit/domainTypes.test.ts
```

Expected: PASS

**Step 5: Run typecheck**

```bash
npx tsc --noEmit
```

Expected: No errors.

**Step 6: Commit**

```bash
git add src/types/ src/features/*/contracts.ts tests/unit/domainTypes.test.ts && git commit -m "feat(A2.1): define domain types and feature contracts"
```

---

### Task 5: A2.2 — Local storage wrapper + schema versioning

> **Claude prompt:** See Appendix B, Ticket 5

**Senior Review:** Is raw AsyncStorage imported elsewhere? (should not be) Are migrations idempotent? Does parse failure fail safely?

**Additional files from prompt pack:**
- Create: `src/utils/json.ts` (shared safe parse/stringify with typed fallback)
- Tests: `tests/unit/storage-migrations.test.ts` + `tests/unit/storage-wrapper.test.ts` (separate files)
- Additional test: idempotent migration rerun

**Files:**
- Create: `src/core/storage/keys.ts`
- Create: `src/core/storage/storage.ts`
- Create: `src/core/storage/migrations.ts`
- Create: `src/core/storage/secure.ts` (stub)
- Test: `tests/unit/storage.test.ts`

**Step 1: Write the failing test**

```typescript
// tests/unit/storage.test.ts
import { typedGet, typedSet, migrateStorage } from "../../src/core/storage/storage";

describe("storage wrapper", () => {
  it("should round-trip typed values", async () => {
    await typedSet("streak_state", { streakCount: 5, todayStatus: "pledged", freezeTokensRemaining: 0, version: 1 });
    const result = await typedGet("streak_state");
    expect(result?.streakCount).toBe(5);
  });

  it("should return null for missing keys", async () => {
    const result = await typedGet("streak_state");
    expect(result).toBeNull();
  });

  it("should handle corrupted JSON gracefully", async () => {
    // manually set bad JSON via AsyncStorage
    const AsyncStorage = require("@react-native-async-storage/async-storage");
    await AsyncStorage.setItem("@unplugged/streak_state", "not json");
    const result = await typedGet("streak_state");
    expect(result).toBeNull();
  });
});

describe("migrations", () => {
  it("should migrate v0 to v1", async () => {
    const result = await migrateStorage();
    expect(result.version).toBe(1);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npx jest tests/unit/storage.test.ts
```

Expected: FAIL — modules not found.

**Step 3: Write implementation**

`src/core/storage/keys.ts` — centralized key definitions with `@unplugged/` prefix.

`src/core/storage/storage.ts` — typed `typedGet<T>()`, `typedSet<T>()`, `typedRemove()` wrappers around AsyncStorage. Safe JSON parse with try/catch returning null on failure.

`src/core/storage/migrations.ts` — schema version check + migration function.

`src/core/storage/secure.ts` — stub that exports placeholder for future expo-secure-store usage.

**Step 4: Run test to verify it passes**

```bash
npx jest tests/unit/storage.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/core/storage/ tests/unit/storage.test.ts && git commit -m "feat(A2.2): typed AsyncStorage wrapper with migrations"
```

---

### Task 6: A2.3 — ID/session utilities + date helpers

> **Claude prompt:** See Appendix B, Ticket 6

**Senior Review:** Any UTC-only shortcuts? (reject) Any hidden `new Date()` in pure helper without input? Is timezone handling explicit?

**Additional from prompt pack:**
- `createFocusSessionId()` in id.ts
- No external uuid dependency — use built-in APIs
- Separate test files: `tests/unit/date-utils.test.ts` + `tests/unit/id-utils.test.ts`

**Files:**
- Create: `src/utils/id.ts`
- Create: `src/utils/date.ts`
- Create: `src/utils/time.ts`
- Create: `src/core/localization/timezone.ts`
- Test: `tests/unit/dateUtils.test.ts`

**Step 1: Write the failing test**

```typescript
// tests/unit/dateUtils.test.ts
import { getLocalDateKey, isSameLocalDate, generateAnonymousId, generateSessionId } from "../../src/utils/date";
import { generateAnonymousId, generateSessionId } from "../../src/utils/id";

describe("date utils", () => {
  it("getLocalDateKey returns YYYY-MM-DD", () => {
    const key = getLocalDateKey(new Date("2026-03-15T10:00:00"));
    expect(key).toBe("2026-03-15");
  });

  it("isSameLocalDate handles same day", () => {
    expect(isSameLocalDate("2026-03-15", "2026-03-15")).toBe(true);
  });

  it("isSameLocalDate handles different days", () => {
    expect(isSameLocalDate("2026-03-15", "2026-03-16")).toBe(false);
  });
});

describe("id utils", () => {
  it("generates unique anonymous IDs", () => {
    const id1 = generateAnonymousId();
    const id2 = generateAnonymousId();
    expect(id1).not.toBe(id2);
    expect(id1.length).toBeGreaterThan(10);
  });

  it("generates unique session IDs", () => {
    const id1 = generateSessionId();
    const id2 = generateSessionId();
    expect(id1).not.toBe(id2);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npx jest tests/unit/dateUtils.test.ts
```

Expected: FAIL

**Step 3: Write implementation**

- `src/utils/id.ts`: UUID-based `generateAnonymousId()` and `generateSessionId()`
- `src/utils/date.ts`: `getLocalDateKey(date)`, `isSameLocalDate(a, b)`, `getYesterday(dateKey)`
- `src/utils/time.ts`: `formatTime(date)`, `parseTimeString(str)`
- `src/core/localization/timezone.ts`: `getTimezoneOffset()`, `refreshTimezone()`

**Step 4: Run test to verify it passes**

```bash
npx jest tests/unit/dateUtils.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/utils/ src/core/localization/ tests/unit/dateUtils.test.ts && git commit -m "feat(A2.3): add ID generators, date/time helpers, timezone utils"
```

---

## Phase B — Core Retention Engine

---

### Task 7: B1.1 — Streak state machine (THE BACKBONE)

> **Claude prompt:** See Appendix B, Ticket 7

**Senior Review:** Is it truly pure? Did AI bury business rules in tests only? (reject) Are reason codes explicit (good for analytics/UI)?

**Additional from prompt pack:**
- Return shape: `{ nextState, resultCode, metadata? }` — not just state
- Result codes as string union: `"ok" | "already_pledged" | "checkin_not_allowed"` etc.
- Track `bestStreak`
- `consumeFreezeToken()` hook-ready (can be no-op)
- `applyMissedDayTransition()` as explicit action
- No `Date.now()` internally — explicit local date/time inputs
- Spec doc (`docs/streak-machine-spec.md`) must include: state fields, allowed transitions, invalid transitions, reason codes

**Files:**
- Create: `src/features/pledge/streakMachine.ts`
- Test: `tests/unit/streakMachine.test.ts`

**Step 1: Write the failing tests (exhaustive)**

```typescript
// tests/unit/streakMachine.test.ts
import { takePledge, submitCheckin, advanceDay, createInitialStreak } from "../../src/features/pledge/streakMachine";

describe("streak machine", () => {
  const today = "2026-03-15";
  const yesterday = "2026-03-14";

  it("creates initial state", () => {
    const state = createInitialStreak();
    expect(state.streakCount).toBe(0);
    expect(state.todayStatus).toBe("unpledged");
  });

  it("takes pledge once per day", () => {
    const state = createInitialStreak();
    const result = takePledge(state, today);
    expect(result.state.todayStatus).toBe("pledged");
    expect(result.state.lastPledgeLocalDate).toBe(today);
  });

  it("rejects duplicate pledge same day", () => {
    const state = createInitialStreak();
    const first = takePledge(state, today);
    const second = takePledge(first.state, today);
    expect(second.outcome).toBe("already_pledged");
  });

  it("check-in yes increments streak", () => {
    const state = createInitialStreak();
    const pledged = takePledge(state, today);
    const checked = submitCheckin(pledged.state, today, "yes");
    expect(checked.state.streakCount).toBe(1);
    expect(checked.state.todayStatus).toBe("checked_yes");
  });

  it("check-in no does not increment streak", () => {
    const state = createInitialStreak();
    const pledged = takePledge(state, today);
    const checked = submitCheckin(pledged.state, today, "no");
    expect(checked.state.streakCount).toBe(0);
    expect(checked.state.todayStatus).toBe("checked_no");
  });

  it("rejects check-in without pledge", () => {
    const state = createInitialStreak();
    const result = submitCheckin(state, today, "yes");
    expect(result.outcome).toBe("no_pledge");
  });

  it("rejects duplicate check-in", () => {
    const state = createInitialStreak();
    const pledged = takePledge(state, today);
    const first = submitCheckin(pledged.state, today, "yes");
    const second = submitCheckin(first.state, today, "yes");
    expect(second.outcome).toBe("already_checked_in");
  });

  it("consecutive misses reset streak", () => {
    let state = createInitialStreak();
    // Day 1: pledge + yes
    state = takePledge(state, "2026-03-14").state;
    state = submitCheckin(state, "2026-03-14", "yes").state;
    expect(state.streakCount).toBe(1);
    // Day 2: pledge + no
    state = advanceDay(state, "2026-03-15");
    state = takePledge(state, "2026-03-15").state;
    state = submitCheckin(state, "2026-03-15", "no").state;
    expect(state.streakCount).toBe(0);
  });

  it("serializes and deserializes correctly", () => {
    const state = createInitialStreak();
    const pledged = takePledge(state, today);
    const json = JSON.stringify(pledged.state);
    const parsed = JSON.parse(json);
    expect(parsed.todayStatus).toBe("pledged");
    expect(parsed.version).toBe(1);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npx jest tests/unit/streakMachine.test.ts -v
```

Expected: FAIL — module not found.

**Step 3: Write implementation**

Pure functions only. No UI, no storage, no side effects.

```typescript
// src/features/pledge/streakMachine.ts
import { StreakState, DailyStatus } from "../../types/domain";

type Outcome =
  | "pledge_taken"
  | "already_pledged"
  | "checkin_yes"
  | "checkin_no"
  | "no_pledge"
  | "already_checked_in"
  | "day_advanced";

type MachineResult = {
  state: StreakState;
  outcome: Outcome;
};

export function createInitialStreak(): StreakState {
  return {
    streakCount: 0,
    todayStatus: "unpledged",
    freezeTokensRemaining: 0,
    version: 1,
  };
}

export function takePledge(state: StreakState, localDate: string): MachineResult {
  if (state.lastPledgeLocalDate === localDate) {
    return { state, outcome: "already_pledged" };
  }
  return {
    state: {
      ...state,
      todayStatus: "pledged",
      lastPledgeLocalDate: localDate,
    },
    outcome: "pledge_taken",
  };
}

export function submitCheckin(
  state: StreakState,
  localDate: string,
  answer: "yes" | "no"
): MachineResult {
  if (state.todayStatus === "unpledged") {
    return { state, outcome: "no_pledge" };
  }
  if (state.todayStatus === "checked_yes" || state.todayStatus === "checked_no") {
    return { state, outcome: "already_checked_in" };
  }

  const newStatus: DailyStatus = answer === "yes" ? "checked_yes" : "checked_no";
  const newStreak = answer === "yes" ? state.streakCount + 1 : 0;

  return {
    state: {
      ...state,
      todayStatus: newStatus,
      lastCheckinLocalDate: localDate,
      streakCount: newStreak,
    },
    outcome: answer === "yes" ? "checkin_yes" : "checkin_no",
  };
}

export function advanceDay(state: StreakState, newLocalDate: string): StreakState {
  return {
    ...state,
    todayStatus: "unpledged",
  };
}
```

**Step 4: Run test to verify it passes**

```bash
npx jest tests/unit/streakMachine.test.ts -v
```

Expected: PASS (all 8 tests)

**Step 5: Commit**

```bash
git add src/features/pledge/streakMachine.ts tests/unit/streakMachine.test.ts && git commit -m "feat(B1.1): streak state machine with exhaustive tests"
```

---

### Task 8: B1.2 — Check-in timing rules

> **Claude prompt:** See Appendix B, Ticket 8

**Senior Review:** Are boundaries explicit and tested? No duplication of streak logic? Good reason codes for UI and analytics?

**Additional from prompt pack:**
- Export config constants: `GRACE_WINDOW_MINUTES` (default 120), `RETRO_CHECKIN_CUTOFF_LOCAL_HOUR`
- `getCheckinEligibility(...)` returning structured result with reason codes: `"before_window" | "within_window" | "within_grace" | "retro_allowed" | "retro_expired" | "wrong_day"`
- Inputs must include explicit current local datetime (no hidden `now`)

**Files:**
- Create: `src/features/pledge/checkinRules.ts`
- Test: `tests/unit/checkinRules.test.ts`

**Step 1: Write the failing tests**

```typescript
// tests/unit/checkinRules.test.ts
import {
  isWithinCheckinWindow,
  isWithinGraceWindow,
  isRetroCheckinEligible,
  getGraceWindowEnd,
} from "../../src/features/pledge/checkinRules";

describe("checkin timing rules", () => {
  it("allows check-in after reminder time", () => {
    const reminderTime = "21:00";
    const now = new Date("2026-03-15T21:30:00");
    expect(isWithinCheckinWindow(reminderTime, now)).toBe(true);
  });

  it("rejects check-in before reminder time", () => {
    const reminderTime = "21:00";
    const now = new Date("2026-03-15T14:00:00");
    expect(isWithinCheckinWindow(reminderTime, now)).toBe(false);
  });

  it("allows grace window (+2h)", () => {
    const graceEnd = new Date("2026-03-15T23:00:00").toISOString();
    const now = new Date("2026-03-15T22:30:00");
    expect(isWithinGraceWindow(graceEnd, now)).toBe(true);
  });

  it("rejects after grace window", () => {
    const graceEnd = new Date("2026-03-15T23:00:00").toISOString();
    const now = new Date("2026-03-16T00:30:00");
    expect(isWithinGraceWindow(graceEnd, now)).toBe(false);
  });

  it("retro check-in eligible for yesterday only", () => {
    expect(isRetroCheckinEligible("2026-03-14", "2026-03-15")).toBe(true);
    expect(isRetroCheckinEligible("2026-03-13", "2026-03-15")).toBe(false);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npx jest tests/unit/checkinRules.test.ts -v
```

Expected: FAIL

**Step 3: Write implementation**

Pure functions. Use local date keys. No storage/UI coupling.

**Step 4: Run test to verify it passes**

```bash
npx jest tests/unit/checkinRules.test.ts -v
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/features/pledge/checkinRules.ts tests/unit/checkinRules.test.ts && git commit -m "feat(B1.2): check-in timing rules with boundary tests"
```

---

### Task 9: B1.3 — Pledge engine (message selection)

> **Claude prompt:** See Appendix B, Ticket 9

**Senior Review:** Tone okay (not cheesy/preachy)? Seedable/deterministic logic present? No business gating mixed in?

**Additional from prompt pack:**
- Start with ~30-40 pledge messages (not just ~15)
- Return: `{ selectedPledge, source: "default" | "custom", metadata? }`
- `selectDailyPledge(options)` with optional `customPledges?: string[]` extension point
- Deterministic with seed for testing

**Files:**
- Create: `src/features/pledge/pledgeEngine.ts`
- Create: `src/core/constants/pledges.ts`
- Test: `tests/unit/pledgeEngine.test.ts`

**Step 1: Write the failing test**

```typescript
// tests/unit/pledgeEngine.test.ts
import { getNextPledge, PLEDGE_POOL } from "../../src/features/pledge/pledgeEngine";

describe("pledge engine", () => {
  it("returns a pledge from the pool", () => {
    const pledge = getNextPledge([]);
    expect(PLEDGE_POOL).toContain(pledge);
  });

  it("avoids immediate repeat", () => {
    const history = ["Today I choose presence over distraction."];
    const pledge = getNextPledge(history);
    expect(pledge).not.toBe(history[0]);
  });

  it("handles small pool gracefully", () => {
    const allButOne = PLEDGE_POOL.slice(0, -1);
    const pledge = getNextPledge(allButOne);
    expect(pledge).toBeDefined();
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npx jest tests/unit/pledgeEngine.test.ts -v
```

Expected: FAIL

**Step 3: Write implementation**

Pool of ~15 pledge messages. `getNextPledge(recentHistory)` picks from pool excluding last used.

**Step 4: Run test to verify it passes**

```bash
npx jest tests/unit/pledgeEngine.test.ts -v
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/features/pledge/pledgeEngine.ts src/core/constants/pledges.ts tests/unit/pledgeEngine.test.ts && git commit -m "feat(B1.3): pledge engine with no-repeat message selection"
```

---

### Task 10: B2.1 — Notification permission service

> **Claude prompt:** See Appendix B, Ticket 11

**Senior Review:** No hidden permission request on import/init? Status mapping is app-friendly and explicit? Copy tone matches Unplugged?

**Additional from prompt pack:**
- Create: `src/core/notifications/contracts.ts` (shared types)
- Normalized status enum: `"undetermined" | "granted" | "denied" | "provisional" | "unsupported"`
- `canScheduleNotifications(status)` helper
- Test: `canScheduleNotifications()` behavior, copy helper fallback when why is empty

**Files:**
- Create: `src/core/notifications/permissions.ts`
- Create: `src/core/notifications/copy.ts`

**Step 1: Write permissions.ts**

Wrap expo-notifications permission API. Export: `getPermissionStatus()`, `requestPermission()`. No auto-request on startup.

**Step 2: Write copy.ts**

Morning/evening notification copy variants. Includes personalized "why" if available.

**Step 3: Commit**

```bash
git add src/core/notifications/ && git commit -m "feat(B2.1): notification permission service + copy variants"
```

---

### Task 11: B2.2 — Local notification scheduler

> **Claude prompt:** See Appendix B, Ticket 12

**Senior Review:** Truly idempotent? (critical) No permission prompts inside scheduler? Local storage metadata is clean and versionable?

**Additional from prompt pack:**
- `ensureReminderScheduleConsistency()` optional helper
- Store scheduled notification identifiers locally — re-running with same prefs must not create duplicates
- Test: idempotent schedule behavior, schedule no-op when permission not allowed

**Files:**
- Create: `src/core/notifications/scheduler.ts`

**Step 1: Write scheduler**

`scheduleMorningReminder(time)`, `scheduleEveningReminder(time)`, `cancelAll()`, `reschedule(newTimes)`. Stores notification IDs in AsyncStorage. Uses expo-notifications scheduling API.

**Step 2: Commit**

```bash
git add src/core/notifications/scheduler.ts && git commit -m "feat(B2.2): local notification scheduler for morning/evening reminders"
```

---

### Task 12: B2.3 — Notification tap handling + deep links

> **Claude prompt:** See Appendix B, Ticket 13

**Senior Review:** No navigation logic duplicated in screens? Unknown payload fallback is safe? Handlers aren't doing business logic?

**Additional from prompt pack:**
- `tests/integration/notification-deeplink.test.ts` + `tests/unit/notificationHandlers.test.ts`
- Routes should include future-safe: paywall, widget unlock route
- Ensure cleanup on unmount

**Files:**
- Create: `src/core/notifications/handlers.ts`
- Create: `src/core/navigation/routes.ts`
- Modify: `app/_layout.tsx`

**Step 1: Write handler**

Parse notification payload → route to correct screen. Morning → Home, Evening → Check-in. Safe fallback.

**Step 2: Wire into root layout**

Add notification response listener in `_layout.tsx`.

**Step 3: Commit**

```bash
git add src/core/notifications/handlers.ts src/core/navigation/routes.ts app/_layout.tsx && git commit -m "feat(B2.3): notification tap handling with deep link routing"
```

---

## Phase C — Onboarding

---

### Task 13: C1.1 — Onboarding state store + selectors

> **Claude prompt:** See Appendix B, Ticket 10

**Senior Review:** Is it resumable and robust? Any UI logic leaking into state? Are step IDs/flow explicit and future-safe?

**Additional from prompt pack:**
- State should include: `morningReminderTime`, `eveningReminderTime`, `notificationsPermissionStatus` (normalized enum), timestamps, version
- API: `savePartialOnboardingState(patch)`, `resetOnboardingState()` (debug-safe)
- Selectors: `isReadyForFirstPledge()`, `isReadyForReminderSetup()`, `getWhyPreviewShort()`

**Files:**
- Create: `src/features/onboarding/state.ts`
- Create: `src/features/onboarding/selectors.ts`
- Test: `tests/unit/onboardingState.test.ts`

**Step 1: Write the failing test**

```typescript
// tests/unit/onboardingState.test.ts
import { getOnboardingProgress, isOnboardingComplete, resetOnboarding } from "../../src/features/onboarding/state";

describe("onboarding state", () => {
  it("starts incomplete", async () => {
    const progress = await getOnboardingProgress();
    expect(isOnboardingComplete(progress)).toBe(false);
  });

  it("detects completion", () => {
    const progress = { currentStep: 6, completed: true, whySet: true, firstPledgeTaken: true, reminderTimeSet: true };
    expect(isOnboardingComplete(progress)).toBe(true);
  });

  it("supports resume after interrupt", async () => {
    // set partial progress, reload, verify step resumes
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npx jest tests/unit/onboardingState.test.ts -v
```

Expected: FAIL

**Step 3: Write implementation**

Persistence via typed storage wrapper from A2.2. Stores current step, optional name, why, reminder prefs.

**Step 4: Run test to verify it passes**

```bash
npx jest tests/unit/onboardingState.test.ts -v
```

Expected: PASS

**Step 5: Commit**

```bash
git add src/features/onboarding/ tests/unit/onboardingState.test.ts && git commit -m "feat(C1.1): onboarding state store with resume + selectors"
```

---

### Task 14: C1.2 — Onboarding screens (Welcome → Why → Name → First Pledge)

> **Claude prompt:** See Appendix B, Ticket 14

**Senior Review:** No paywall sneaked in? Why collection is friction-light, not a form wall? First pledge feels rewarding but not over-animated?

**Additional from prompt pack:**
- Create: `src/ui/components/Screen.tsx` (base screen wrapper)
- Why screen: CTA disabled until valid why exists
- First pledge: if action layer not ready, use temporary onboarding-safe adapter and mark TODO
- Tests: `tests/integration/onboarding-first-pledge-flow.test.ts` + `tests/unit/onboardingScreens.test.ts`

**Files:**
- Create: `app/(onboarding)/_layout.tsx`
- Create: `app/(onboarding)/welcome.tsx`
- Create: `app/(onboarding)/why.tsx`
- Create: `app/(onboarding)/name.tsx`
- Create: `app/(onboarding)/first-pledge.tsx`
- Create: `src/ui/components/Vela.tsx` (basic version)
- Create: `src/ui/components/CTAButton.tsx`
- Create: `src/ui/components/WhyCard.tsx`
- Create: `src/ui/components/PledgeCard.tsx`
- Create: `src/ui/theme/tokens.ts`
- Create: `src/ui/theme/typography.ts`
- Create: `src/core/constants/colors.ts`
- Create: `src/core/constants/spacing.ts`

**Step 1: Write theme tokens**

Colors from design doc Section 2:
```typescript
export const colors = {
  background: "#0f0f0f",
  text: "#f5f2ed",
  accent: "#5bb5a2",
  amber: "#e8a838",  // earned moments only
  muted: "#6b7280",
};
```

**Step 2: Build Vela placeholder component**

Simple animated breathing pulse using react-native-reanimated. States: idle, lit, steady, dim.

**Step 3: Build onboarding screens**

- Welcome: Vela + "Welcome to Unplugged" + Start CTA
- Why: Quick choices + optional custom text → saves `whyPrimary` + `whyShort`
- Name: Optional text input, "Stored on this device" copy
- First Pledge: Show pledge card, "Light Vela" CTA, success animation + haptic

**Step 4: Wire navigation**

Onboarding layout with step-based routing. No back on Welcome.

**Step 5: Manual QA**

Run on simulator: complete full onboarding flow, verify state persists.

**Step 6: Commit**

```bash
git add app/\(onboarding\)/ src/ui/ src/core/constants/colors.ts src/core/constants/spacing.ts && git commit -m "feat(C1.2): onboarding screens with Vela, why, name, first pledge"
```

---

### Task 15: C1.3 — Reminder time setup + permission ask

> **Claude prompt:** See Appendix B, Ticket 15

**Senior Review:** Permission ask only on explicit CTA (critical)? Denied path is still smooth? No paywall after onboarding completion?

**Files:**
- Create: `app/(onboarding)/reminder-time.tsx`
- Create: `app/(onboarding)/complete.tsx`

**Step 1: Build reminder-time screen**

Time picker for evening check-in. "Enable reminders" CTA triggers permission request. "Skip / I'll check in manually" path works fully.

**Step 2: Build complete screen**

Brief celebration, then route to main app.

**Step 3: Wire notification scheduling**

If permission granted: schedule evening reminder via B2.2.

**Step 4: Manual QA**

Test: granted path, denied path, skip path.

**Step 5: Commit**

```bash
git add app/\(onboarding\)/reminder-time.tsx app/\(onboarding\)/complete.tsx && git commit -m "feat(C1.3): reminder setup with contextual permission ask"
```

---

## Phase D — Home Ritual + Evening Check-In

---

### Task 16: D1.1 — Home screen shell

> **Claude prompt:** See Appendix B, Ticket 16

**Senior Review:** One primary CTA only? Why is visible (retention-critical)? No early premium clutter?

**Additional from prompt pack:**
- Include placeholder areas (non-functional): next milestone summary, progressive setup prompt slot (empty), focus block entry point
- Tests: `tests/unit/homeScreenStates.test.ts` + `tests/integration/home-screen-rendering.test.ts`

**Files:**
- Create: `app/(main)/_layout.tsx`
- Create: `app/(main)/home.tsx`
- Create: `src/ui/components/StreakRing.tsx`

**Step 1: Build Home screen**

Shows: greeting (+ name if set), Vela, streak number, today's pledge card, why card, next check-in time, milestone preview.

CTA changes by state:
- `unpledged` → "Take My Pledge"
- `pledged` → "Promise Made ✓"
- evening window → "Check in tonight"
- `checked_yes` → "Day complete ✓"

**Step 2: Commit**

```bash
git add app/\(main\)/ src/ui/components/StreakRing.tsx && git commit -m "feat(D1.1): home screen with Vela, streak, pledge state CTA"
```

---

### Task 17: D1.2 — Pledge action wiring

> **Claude prompt:** See Appendix B, Ticket 17

**Senior Review:** UI doesn't touch storage directly? Action layer returns structured result codes? Duplicate pledge path is graceful?

**Additional from prompt pack:**
- Create `getTodayPledgeViewModel()` in pledgeActions.ts
- Test: action layer handles missing initial state (bootstraps defaults)

**Files:**
- Create: `src/features/pledge/pledgeActions.ts`
- Test: `tests/integration/pledge-checkin-loop.test.ts`

**Step 1: Write the failing test**

```typescript
describe("pledge action", () => {
  it("takes pledge, persists, updates streak state", async () => {
    const result = await takePledgeAction();
    expect(result.outcome).toBe("pledge_taken");
    // verify persisted
    const loaded = await loadStreakState();
    expect(loaded.todayStatus).toBe("pledged");
  });

  it("blocks duplicate pledge", async () => {
    await takePledgeAction();
    const result = await takePledgeAction();
    expect(result.outcome).toBe("already_pledged");
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npx jest tests/integration/pledge-checkin-loop.test.ts -v
```

Expected: FAIL

**Step 3: Write implementation**

Orchestrates: load state → call streakMachine.takePledge → persist → trigger Vela animation + haptic → stub widget payload snapshot.

**Step 4: Run test to verify it passes**

Expected: PASS

**Step 5: Commit**

```bash
git add src/features/pledge/pledgeActions.ts tests/integration/pledge-checkin-loop.test.ts && git commit -m "feat(D1.2): pledge action wiring with persistence"
```

---

### Task 18: D2.1 — Check-in screen UI

> **Claude prompt:** See Appendix B, Ticket 18

**Senior Review:** "Yes" path is truly fast (10 sec)? "Not really" isn't punitive? No business logic leaked into UI?

**Additional trigger chips from prompt pack:** social media, short videos, messaging, news, work avoidance, other

**Files:**
- Create: `app/(main)/checkin.tsx`
- Create: `app/modal/reflection-log.tsx`

**Step 1: Build check-in screen**

Two primary buttons: "Yes, I kept it" / "Not really". Optional trigger chips on "Not really" (social media, boredom, stress, habit, other). No shame copy. Reflection skippable.

**Step 2: Commit**

```bash
git add app/\(main\)/checkin.tsx app/modal/reflection-log.tsx && git commit -m "feat(D2.1): evening check-in UI with trigger chips"
```

---

### Task 19: D2.2 — Check-in action wiring + streak update

> **Claude prompt:** See Appendix B, Ticket 19

**Senior Review:** Timing rules only used via action layer? Duplicate submit protection present? Action layer returns structured results (not booleans only)?

**Additional from prompt pack:**
- Create: `getCheckinEligibilityForToday(context)` and optional `getCheckinViewModel(context)`
- Return: `{ success/blocked, reasonCode, updatedStateSummary, reflectionNeeded }`
- UI must not call streak machine or checkinRules directly

**Files:**
- Create: `src/features/pledge/checkinActions.ts`
- Modify: `tests/integration/pledge-checkin-loop.test.ts`

**Step 1: Extend integration tests**

```typescript
describe("checkin action", () => {
  it("yes flow increments streak", async () => {
    await takePledgeAction();
    const result = await submitCheckinAction("yes");
    expect(result.state.streakCount).toBe(1);
    expect(result.state.todayStatus).toBe("checked_yes");
  });

  it("no flow resets streak", async () => {
    await takePledgeAction();
    const result = await submitCheckinAction("no");
    expect(result.state.streakCount).toBe(0);
  });

  it("respects timing rules", async () => {
    // without pledge: rejected
  });

  it("blocks duplicate check-in", async () => {
    await takePledgeAction();
    await submitCheckinAction("yes");
    const result = await submitCheckinAction("yes");
    expect(result.outcome).toBe("already_checked_in");
  });
});
```

**Step 2: Run test to verify it fails**

```bash
npx jest tests/integration/pledge-checkin-loop.test.ts -v
```

Expected: FAIL on new tests

**Step 3: Write implementation**

Orchestrates: load state → call streakMachine.submitCheckin → persist → update Vela → check milestone thresholds → stub widget payload.

**Step 4: Run test to verify it passes**

Expected: PASS

**Step 5: Commit**

```bash
git add src/features/pledge/checkinActions.ts tests/integration/pledge-checkin-loop.test.ts && git commit -m "feat(D2.2): check-in action wiring with streak update"
```

---

### Task 20: D2.3 — Retro check-in prompt

> **Claude prompt:** See Appendix B, Ticket 20

**Senior Review:** No duplicate timing logic? Retro prompt doesn't compete with other prompts? Banner is minimal and useful (not naggy)?

**Additional from prompt pack:**
- `getRetroCheckinPromptEligibility(context)` returns: `{ show, reasonCode, targetDateKey, expiresAt, priority }`
- Priority for prompt arbitration: retro > progressive
- Route to check-in with explicit `targetDateKey` parameter

**Files:**
- Create: `src/features/pledge/retroPrompt.ts`
- Modify: `app/(main)/home.tsx` (add retro banner)

**Step 1: Write the failing test**

```typescript
describe("retro prompt", () => {
  it("shows when yesterday missed", () => {
    expect(shouldShowRetroPrompt("2026-03-14", "2026-03-15", "unpledged")).toBe(true);
  });

  it("hidden when yesterday completed", () => {
    expect(shouldShowRetroPrompt("2026-03-14", "2026-03-15", "checked_yes")).toBe(false);
  });

  it("expires after cutoff", () => {
    expect(shouldShowRetroPrompt("2026-03-13", "2026-03-15", "unpledged")).toBe(false);
  });
});
```

**Step 2: Run → fail → implement → run → pass**

**Step 3: Wire banner into Home screen**

**Step 4: Commit**

```bash
git add src/features/pledge/retroPrompt.ts app/\(main\)/home.tsx && git commit -m "feat(D2.3): retro check-in prompt with one-day eligibility"
```

---

## Phase E — Milestones (parallelizable after D)

---

### Task 21: E1.1 — Milestone engine + unlock tracking

> **Claude prompt:** See Appendix B, Ticket 21

**Senior Review:** Data-driven thresholds (not `if streak === 7` scattered)? Free vs premium logic clear and future-safe? No UI leakage?

**Additional from prompt pack:**
- Free thresholds: 3, 7, 14, 30 (prompt pack adds 3-day milestone)
- Each entry: id, days, tier, title, optional description, badgeKey/artworkKey (future-ready)
- Helpers: `getNextMilestone()`, `getUnlockedMilestones()`, `detectNewUnlocks(previousStreak, nextStreak)`, `isMilestonePremium()`

**Files:**
- Create: `src/features/milestones/milestones.ts`
- Create: `src/features/milestones/badgeUnlocks.ts`
- Test: `tests/unit/milestones.test.ts`

**Step 1: Write the failing test**

```typescript
describe("milestones", () => {
  it("detects 7-day milestone", () => {
    expect(checkMilestone(7)).toEqual({ reached: true, milestone: 7, premium: false });
  });

  it("detects 90-day premium milestone", () => {
    expect(checkMilestone(90)).toEqual({ reached: true, milestone: 90, premium: true });
  });

  it("no milestone at 5 days", () => {
    expect(checkMilestone(5)).toEqual({ reached: false });
  });

  it("no duplicate unlocks", () => {
    const unlocked = [7];
    expect(checkMilestone(7, unlocked)).toEqual({ reached: false });
  });
});
```

**Step 2: Run → fail → implement → run → pass → commit**

Thresholds: 7, 14, 30 (free); 60, 90, 180, 365 (premium).

```bash
git commit -m "feat(E1.1): milestone engine with free/premium thresholds"
```

---

### Task 22: E1.2 — Milestones screen UI

> **Claude prompt:** See Appendix B, Ticket 22

**Senior Review:** Premium upsell is aspirational, not aggressive? Current/next milestone clarity is obvious? No entitlement logic duplicated in UI?

**Files:**
- Create: `app/(main)/milestones.tsx`
- Create: `src/ui/components/MilestoneBadge.tsx`
- Create: `src/ui/components/PremiumBadge.tsx`

Shows unlocked / current / locked milestones. Premium badges visible but clearly marked. Tapping premium → soft paywall.

```bash
git commit -m "feat(E1.2): milestones screen with free/premium badge display"
```

---

### Task 23: E1.3 — Shareable milestone cards

> **Claude prompt:** See Appendix B, Ticket 23

**Senior Review:** No personal data in default share output? Sharing wrapper isolates Expo APIs cleanly? Locked milestones cannot be shared?

**Additional from prompt pack:**
- Create: `src/core/sharing/share.ts` (Expo Sharing wrapper)
- Plain text fallback required for v1 (no canvas/image generation complexity)

**Files:**
- Create: `src/features/milestones/shareCard.ts`

Generate branded share image. No personal data by default. Uses expo-sharing.

```bash
git commit -m "feat(E1.3): shareable milestone cards via expo-sharing"
```

---

## Phase F — Progressive Setup (parallelizable after D)

---

### Task 24: F1.1 — Progressive setup rulebook + engine core

> **Claude prompt:** See Appendix B, Ticket 24

**Senior Review:** Rules are data-driven, not spaghetti? Suppression behavior is intentional (not naggy)? One-prompt-per-session guaranteed?

**Additional from prompt pack:**
- Rules as data objects with: id, priority, audience, condition function/key, prompt payload, snooze duration, cooldown
- Rule inputs: daysSinceInstall, streakCount, missedCheckinsRecent, notificationsEnabled, remindersConfigured, whySet, widgetConfigured, focusSessionsCompleted, entitlementStatus, recentlyDismissedPromptIds, lastMissedCheckinAt
- Example categories: add reminder time, refine why, try focus block, add widget (premium teaser), weekend-specific plan, reflection category setup

**Files:**
- Create: `src/features/progressiveSetup/rulebook.ts`
- Create: `src/features/progressiveSetup/engine.ts`
- Test: `tests/unit/progressiveSetupEngine.test.ts`

**Step 1: Write the failing test**

```typescript
describe("progressive setup engine", () => {
  it("returns one prompt max", () => {
    const prompt = getNextSetupPrompt({ streak: 3, daysSinceInstall: 3, remindersSet: false, premiumStatus: "free" });
    expect(prompt).toBeDefined();
  });

  it("returns null when all setup done", () => {
    const prompt = getNextSetupPrompt({ streak: 30, daysSinceInstall: 30, remindersSet: true, focusUsed: true, widgetSet: true, premiumStatus: "active" });
    expect(prompt).toBeNull();
  });

  it("no prompt after miss", () => {
    const prompt = getNextSetupPrompt({ streak: 0, daysSinceInstall: 5, lastCheckinResult: "no" });
    expect(prompt).toBeNull();
  });

  it("respects snooze", () => {
    const prompt = getNextSetupPrompt({ streak: 3, daysSinceInstall: 3, snoozedUntil: "2026-04-01" }, "2026-03-15");
    expect(prompt).toBeNull();
  });
});
```

**Step 2: Run → fail → implement → run → pass → commit**

Stages from design doc Section 6. One prompt at a time. Snooze/dismiss support.

```bash
git commit -m "feat(F1.1): progressive setup engine with rulebook"
```

---

### Task 25: F1.2 — Progressive prompt UI (Home card)

> **Claude prompt:** See Appendix B, Ticket 25

**Senior Review:** Prompt card looks like guidance, not a popup ad? Retro > Progressive priority respected? UI not mutating rule state directly?

**Additional from prompt pack:**
- Create: `src/ui/components/ProgressivePromptCard.tsx` (renamed from SetupPromptCard)
- Props: title, body, ctaLabel, onAccept, onSnooze, onDismiss, premiumBadge
- Accept routes to: focus-block, settings, paywall, why editor (centralized via routes helper)

**Files:**
- Modify: `app/(main)/home.tsx`
- Create: `src/ui/components/SetupPromptCard.tsx`

One card on Home. Accept/snooze/dismiss. Doesn't stack with retro prompt.

```bash
git commit -m "feat(F1.2): progressive setup prompt card on Home"
```

---

## Phase G — Focus Blocks (parallelizable after D)

---

### Task 26: G1.1 — Focus mode config + session engine

> **Claude prompt:** See Appendix B, Ticket 26

**Senior Review:** Pure engine only (no `setInterval`, no UI state)? 90-minute preset is default? Future words-based mode accommodated cleanly?

**Additional from prompt pack:**
- Preset metadata: id, label, durationMinutes, isRecommended, tier, modeType ("time")
- Extension-friendly shape for future "words" mode
- Explicit state transitions: idle → active → paused → completed/cancelled
- `getFocusSessionStatus()` optional helper
- Test: invalid transition (complete cancelled session) handled safely

**Files:**
- Create: `src/features/focus/focusModes.ts`
- Create: `src/features/focus/sessionEngine.ts`
- Test: `tests/unit/focusSession.test.ts`

**Step 1: Write the failing test**

```typescript
describe("focus session engine", () => {
  it("starts a session", () => {
    const session = startSession(90);
    expect(session.status).toBe("active");
    expect(session.presetMinutes).toBe(90);
  });

  it("pauses and resumes", () => {
    let session = startSession(45);
    session = pauseSession(session);
    expect(session.status).toBe("paused");
    session = resumeSession(session);
    expect(session.status).toBe("active");
  });

  it("completes session", () => {
    let session = startSession(25);
    session = completeSession(session);
    expect(session.status).toBe("completed");
  });

  it("tracks interruptions", () => {
    let session = startSession(90);
    session = recordInterruption(session);
    session = recordInterruption(session);
    expect(session.interruptionCount).toBe(2);
  });
});
```

**Step 2: Run → fail → implement → run → pass → commit**

Presets: 90min, 45min, 25min. Start/pause/complete/cancel. Interruption tracking.

```bash
git commit -m "feat(G1.1): focus session engine with presets and interruption tracking"
```

---

### Task 27: G1.2 — Focus Block screen UI + timer

> **Claude prompt:** See Appendix B, Ticket 27

**Senior Review:** No fake "we block your apps" language? Timer recovery is timestamp-based (critical, not just `setInterval`)? Science copy sourced from approved constants only?

**Additional from prompt pack:**
- Create: `src/ui/components/FocusTimer.tsx`
- Create: `src/features/focus/replacementIdeas.ts` (walk, water, breathe, notes)
- Create: `src/core/constants/science-facts.ts` (or approved claims source module)
- Must recover from background using timestamps, not in-memory timer only

**Files:**
- Create: `app/(main)/focus-block.tsx`

Shows "why" before start. Timer + Vela guarding. Interruption: Resume/End. Science-safe fact line.

```bash
git commit -m "feat(G1.2): focus block screen with timer and Vela guarding"
```

---

### Task 28: G1.3 — Premium focus presets + gating

> No separate prompt pack ticket — handled within G1.2 scope.

**Files:**
- Modify: `src/features/focus/focusModes.ts`
- Modify: `app/(main)/focus-block.tsx`

Free: basic 3 presets. Premium: custom presets. Tapping premium → soft paywall.

```bash
git commit -m "feat(G1.3): premium focus presets with gating"
```

---

## Phase H — Analytics Transport (parallelizable after D)

---

### Task 29: H1.1 — Canonical event definitions

> **Claude prompt:** See Appendix B, Ticket 28

**Senior Review:** No raw event strings scattered anywhere else? Payloads strict enough to be useful? Event taxonomy doc actually maintained (not empty)?

**Additional from prompt pack:**
- Define analytics event payload types as mapped type or discriminated union in `src/types/analytics.ts`
- `createAnalyticsEvent(...)` + `validateAnalyticsPayload(...)` (runtime-light)
- Populate full event list in `docs/event-taxonomy.md` with sections, trigger moments, payload keys, purpose
- Test: event taxonomy docs and code consistency check (basic)

**Files:**
- Create: `src/core/analytics/events.ts`
- Test: `tests/unit/analyticsEvents.test.ts`

**Step 1: Write the failing test**

```typescript
describe("analytics events", () => {
  it("validates known event payloads", () => {
    expect(() => validateEvent("pledge_taken", { localDate: "2026-03-15" })).not.toThrow();
  });

  it("rejects unknown events", () => {
    expect(() => validateEvent("made_up_event", {})).toThrow();
  });
});
```

**Step 2: Run → fail → implement → run → pass → commit**

All events from design doc Section 12. Typed payloads. `track(name, payload)` validates shape.

```bash
git commit -m "feat(H1.1): canonical event definitions with typed payloads"
```

---

### Task 30: H1.2 — Tracker + consent-aware queue

> **Claude prompt:** See Appendix B, Ticket 29

**Senior Review:** Tracker does not call network directly? Consent behavior is explicit (not accidental)? Common metadata attached centrally, not by screens?

**Additional from prompt pack:**
- Queue items: local queue ID, event payload, retryCount, queuedAtISO, lastError?
- `pruneQueue(maxAge/maxCount)` cleanup function
- Tracker auto-attaches: anonymous_id, session_id, app version, timestamp

**Files:**
- Create: `src/core/analytics/tracker.ts`
- Create: `src/core/analytics/queue.ts`

No-ops if consent disabled. Events queued locally. Session ID auto-attached. Survives app restarts.

```bash
git commit -m "feat(H1.2): analytics tracker with consent-aware queue"
```

---

### Task 31: H2.1 — Supabase transport (insert-only)

> **Claude prompt:** See Appendix B, Ticket 30

**Senior Review:** No service key anywhere in app code (critical)? Insert-only behavior respected? Transport returns structured errors (no silent failures)?

**Additional from prompt pack:**
- Create: `src/core/supabase/client.ts` (minimal wrapper, anon key only)
- Create: `src/core/settings/feedback.ts` (feedback submission)
- Handle partial failure in batch inserts
- Test: missing config returns safe error, feedback validation rejects empty messages

**Files:**
- Create: `src/core/analytics/supabaseTransport.ts`

Anon key only. Batched inserts. No reads. Marks sent/failed. Safe offline fallback.

```bash
git commit -m "feat(H2.1): Supabase analytics transport with batched inserts"
```

---

### Task 32: H2.2 — Background flush integration

> **Claude prompt:** See Appendix B, Ticket 31

**Senior Review:** No blocking UI on launch? No flush spam on repeated foreground events? Concurrent flush lock exists?

**Additional from prompt pack:**
- Create: `src/core/analytics/flushScheduler.ts`
- `maybeFlushAnalyticsQueue(reason)` with throttle window (60-120s)
- Concurrent flush overlap prevention (lock/mutex guard)
- Fire-and-forget — never blocks UI rendering

**Files:**
- Modify: `app/_layout.tsx` (add flush on foreground)
- Modify: `src/core/analytics/queue.ts`

Flush on app start + foreground. Throttled. Never blocks UI.

```bash
git commit -m "feat(H2.2): background analytics flush on foreground"
```

---

## Phase I — Premium Monetization

---

### Task 33: I1.1 — RevenueCat client + entitlement service

> **Claude prompt:** See Appendix B, Ticket 32

**Senior Review:** UI can't import RevenueCat SDK directly? Trial correctly maps to premium unlocked? Cached snapshot fallback works?

**Additional from prompt pack:**
- Snapshot includes: status, isPremiumUnlocked, source ("cache" | "network"), updatedAtISO, productIdentifier?, willRenew?
- Support "unknown" status as optional startup fallback (conservative/locked)

**Files:**
- Create: `src/core/revenuecat/client.ts`
- Create: `src/core/revenuecat/entitlements.ts`
- Create: `src/core/revenuecat/customerInfoSync.ts`
- Test: `tests/unit/premiumGating.test.ts`

**Step 1: Write the failing test**

```typescript
describe("entitlement service", () => {
  it("maps free status correctly", () => {
    const status = mapCustomerInfo(mockFreeInfo);
    expect(status).toBe("free");
  });

  it("maps trial status", () => {
    const status = mapCustomerInfo(mockTrialInfo);
    expect(status).toBe("trial");
  });

  it("maps active status", () => {
    const status = mapCustomerInfo(mockActiveInfo);
    expect(status).toBe("active");
  });

  it("maps expired status", () => {
    const status = mapCustomerInfo(mockExpiredInfo);
    expect(status).toBe("expired");
  });

  it("falls back to cached state", async () => {
    // mock network failure
    const status = await getEntitlementStatus();
    expect(status).toBeDefined(); // from cache
  });
});
```

**Step 2: Run → fail → implement → run → pass → commit**

```bash
git commit -m "feat(I1.1): RevenueCat client with entitlement mapping and cache"
```

---

### Task 34: I1.2 — Premium gating helpers

> **Claude prompt:** See Appendix B, Ticket 33

**Senior Review:** No scattered booleans-only gating? Unknown status behavior is explicit? No RevenueCat imports in feature/UI code?

**Additional from prompt pack:**
- Return structured object, not boolean only: `{ allowed, reason, upgradeHint?, sourceStatus? }`
- `getFeatureGateState(featureKey, entitlementSnapshot)` with typed feature key union
- "unknown" → conservative (locked), explicit about it

**Files:**
- Create: `src/features/premium/gating.ts`
- Modify: `tests/unit/premiumGating.test.ts`

Centralized gates: `canUseWidgets()`, `canUseAdvancedMilestones()`, `canUseCustomPledges()`, `canUseInsights()`, `canUseCustomFocus()`. Trial = premium-active.

```bash
git commit -m "feat(I1.2): centralized premium gating helpers"
```

---

### Task 35: I2.1 — Paywall trigger engine

> **Claude prompt:** See Appendix B, Ticket 34

**Senior Review:** No onboarding paywall (hard rule)? Suppression after "Not really" exists? Trigger reasons are explicit and useful?

**Additional from prompt pack:**
- Return: `{ shouldShow, reasonCode, placementHint, featureContext? }`
- Reason codes: `"first_checkin_success" | "day3_fallback" | "premium_feature_tap" | "suppressed_cooldown"` etc.
- Additional context inputs: currentScreen, retroPromptVisible?, progressivePromptVisible?, activeTrialStarted?

**Files:**
- Create: `src/features/premium/paywallTriggers.ts`
- Test: `tests/unit/paywallTriggers.test.ts`

**Step 1: Write the failing test**

```typescript
describe("paywall triggers", () => {
  it("triggers after first evening check-in", () => {
    expect(shouldShowPaywall({ firstCheckinDone: true, paywallShownCount: 0, premiumStatus: "free" })).toBe(true);
  });

  it("triggers at Day 3 fallback", () => {
    expect(shouldShowPaywall({ daysSinceInstall: 3, paywallShownCount: 0, premiumStatus: "free" })).toBe(true);
  });

  it("suppresses after miss", () => {
    expect(shouldShowPaywall({ lastCheckinResult: "no", premiumStatus: "free" })).toBe(false);
  });

  it("suppresses for premium user", () => {
    expect(shouldShowPaywall({ premiumStatus: "active" })).toBe(false);
  });

  it("respects cooldown after dismiss", () => {
    expect(shouldShowPaywall({ lastDismissedAt: recentTimestamp, premiumStatus: "free" })).toBe(false);
  });
});
```

**Step 2: Run → fail → implement → run → pass → commit**

```bash
git commit -m "feat(I2.1): paywall trigger engine with suppression rules"
```

---

### Task 36: I2.2 — Paywall screen + offerings

> **Claude prompt:** See Appendix B, Ticket 35

**Senior Review:** "Continue free" is obvious (critical)? Widget premium value is clear? No manipulative countdowns / fake urgency?

**Additional from prompt pack:**
- Create: `src/ui/components/PaywallPlanCard.tsx` + `PaywallFeatureList.tsx`
- Service: `getPaywallOfferings()`, `purchasePackage()`, `restorePurchases()`, `mapPurchaseResult()`
- Legal subscription disclosure text (compact but compliant)
- No forced hold-to-commit screen in this ticket

**Files:**
- Create: `app/paywall.tsx`
- Create: `src/core/revenuecat/paywall.ts`

Yearly ($29.99, 7-day trial) + Monthly ($4.99, no trial). Clear close button. Restore purchases. Vela Vision Widgets highlighted as hero.

```bash
git commit -m "feat(I2.2): paywall screen with RevenueCat offerings"
```

---

## Phase J — Widgets (Native Swift)

---

### Task 37: J1.1 — Widget payload schema + snapshot builder

> **Claude prompt:** See Appendix B, Ticket 36

**Senior Review:** Payload is versioned (important for future migrations)? Text truncation limits are explicit? No native/bridge logic leaked in?

**Additional from prompt pack:**
- `getWidgetVelaStateFromAppState(...)` helper
- `buildLockedWidgetPayloadTeaser(...)` for free users
- `serializeWidgetPayload(payload)` serialization helper
- deepLinkHint? optional field

**Files:**
- Create: `src/core/widget/widgetPayload.ts`
- Test: `tests/unit/widgetPayloadSchema.test.ts`

**Step 1: Write the failing test**

```typescript
describe("widget payload", () => {
  it("builds valid free payload", () => {
    const payload = buildWidgetPayload({ premiumStatus: "free", streakCount: 5, pledgedToday: true });
    expect(payload.version).toBe(1);
    expect(payload.premiumUnlocked).toBe(false);
  });

  it("builds valid premium payload", () => {
    const payload = buildWidgetPayload({ premiumStatus: "active", streakCount: 15, whyShort: "Be present for my family" });
    expect(payload.premiumUnlocked).toBe(true);
    expect(payload.whyShort).toBe("Be present for my family");
  });

  it("truncates whyShort to 42 chars", () => {
    const longWhy = "A".repeat(100);
    const payload = buildWidgetPayload({ premiumStatus: "active", whyShort: longWhy });
    expect(payload.whyShort!.length).toBeLessThanOrEqual(42);
  });

  it("handles missing optional fields", () => {
    const payload = buildWidgetPayload({ premiumStatus: "free", streakCount: 0 });
    expect(payload.firstName).toBeUndefined();
    expect(payload.whyShort).toBeUndefined();
  });
});
```

**Step 2: Run → fail → implement → run → pass → commit**

```bash
git commit -m "feat(J1.1): widget payload schema with snapshot builder"
```

---

### Task 38: J1.2 — App Group write bridge (JS → shared storage)

> **Claude prompt:** See Appendix B, Ticket 37

**Senior Review:** Native bridge is tiny and focused? Non-iOS behavior is safe no-op? App Group identifier isn't hardcoded everywhere?

**Additional from prompt pack:**
- `isWidgetBridgeAvailable()` helper
- `clearWidgetPayloadSnapshot()` function
- Native side should not parse business payload — just store
- Centralize App Group identifier config from app config/env

**Files:**
- Create: `src/core/widget/widgetBridge.ts`
- Create: `plugins/withAppGroups.ts`

JS writes serialized payload to shared App Group container. Safe no-op on non-iOS. Expo config plugin adds App Groups entitlement.

```bash
git commit -m "feat(J1.2): App Group write bridge for widget payload"
```

---

### Task 39: J2.1 — Widget target + App Group config

> **Claude prompt:** See Appendix B, Ticket 38

**Senior Review:** Prebuild-safe approach (critical)? App + widget share same App Group ID? No hidden manual-only Xcode steps without docs?

**Files:**
- Create: `plugins/withUnpluggedWidget.ts`
- Create: `native/widget-extension-template/UnpluggedWidget/Info.plist.template`

Expo config plugin adds WidgetKit target. App Groups entitlement on both app and widget. Must survive `expo prebuild`.

```bash
git commit -m "feat(J2.1): widget extension target with App Group config plugin"
```

---

### Task 40: J2.2 — Widget data reader + timeline provider (Swift)

> **Claude prompt:** See Appendix B, Ticket 39

**Senior Review:** Defensive decoding (no widget crashes)? No purchase/business logic in widget? Fallback entry is graceful, not blank/broken?

**Additional from prompt pack:**
- `readSharedWidgetPayload()` returns typed result: `success(payload) | missing | decodeError | storageError`
- Unknown version → fallback handling
- Manual QA checklist: valid payload, missing, corrupt, old/unknown version

**Files:**
- Create: `native/widget-extension-template/UnpluggedWidget/SharedPayload.swift`
- Create: `native/widget-extension-template/UnpluggedWidget/AppGroupReader.swift`
- Create: `native/widget-extension-template/UnpluggedWidget/TimelineProvider.swift`

Reads shared App Group payload. Decodes safely with fallback. Produces timeline entries.

```bash
git commit -m "feat(J2.2): Swift widget timeline provider with safe payload decoding"
```

---

### Task 41: J2.3 — Premium widget UI (small + medium)

> **Claude prompt:** See Appendix B, Ticket 40

**Senior Review:** Free widget teaser looks intentional (not punitive)? Deep links are centralized and correct? Widget UI doesn't overreach beyond payload data?

**Files:**
- Create: `native/widget-extension-template/UnpluggedWidget/WidgetEntryView.swift`
- Create: `native/widget-extension-template/UnpluggedWidget/UnpluggedWidget.swift`
- Create: `native/widget-extension-template/UnpluggedWidget/UnpluggedWidgetBundle.swift`
- Create: `native/widget-extension-template/UnpluggedWidget/DeepLinkBuilder.swift`

**Small:** Vela + streak + pledge status.
**Medium (hero premium):** Vela + whyShort + streak + next milestone + today status.
**Free state:** "Unlock Vela widgets in Unplugged" + deep-link to `unplugged://paywall/widgets`.
**Premium state:** Full content. Tap deep-links into app.

```bash
git commit -m "feat(J2.3): premium widget UI with small + medium families"
```

---

## Phase K — Insights + Personalization (parallelizable after D)

---

### Task 42: K1.1 — Insights aggregation engine

> **Claude prompt:** See Appendix B, Ticket 41

**Senior Review:** Pure aggregation only (no UI copy strings)? "Insufficient data" state exists? No fake precision from tiny samples?

**Additional from prompt pack:**
- Create: `src/features/insights/contracts.ts`, `aggregation.ts`, `segments.ts`, `insightCopyKeys.ts`
- `InsightTimeRange`: "7d" | "30d" | "90d"
- Helpers: `filterRecordsByRange()`, `groupByWeekday()`, `groupByLocalDate()`
- Map findings to copy keys only (not raw copy): "best_day_of_week", "common_trigger_short_videos", etc.
- Return "insufficient_data" instead of fake precision with low sample sizes

**Files:**
- Create: `src/features/milestones/insightsAggregation.ts` (or `src/features/insights/`)
- Test: `tests/unit/insightsAggregation.test.ts`

Local aggregation: weekly completion rate, misses by trigger category, best/worst days, focus block completion rate.

```bash
git commit -m "feat(K1.1): insights aggregation engine with weekly summaries"
```

---

### Task 43: K1.2 — Insights screen UI + premium gating

> **Claude prompt:** See Appendix B, Ticket 42

**Senior Review:** No fake charts from poor data? Free teaser isn't a wall of locked content? UI consumes snapshot cleanly (no duplicated logic)?

**Additional from prompt pack:**
- Support 4 states: premium + enough data, premium + insufficient data, free teaser, error/fallback
- Create: `InsightCard.tsx`, `InsightChartBars.tsx` (simple bars with RN Views, no heavy chart lib), `InsightEmptyState.tsx`
- No heavy chart libraries

**Files:**
- Create: `app/(main)/insights.tsx`

Free: teaser view. Premium: full weekly summaries. Tapping premium sections → soft paywall.

```bash
git commit -m "feat(K1.2): insights screen with premium gating"
```

---

### Task 44: K2.1 — Why editor + widget-safe version

> **Claude prompt:** See Appendix B, Ticket 43

**Senior Review:** One source of truth for `whyShort`? Live preview feels useful, not complex? No duplicate truncation logic in multiple modules?

**Additional from prompt pack:**
- Create: `src/features/why/whyState.ts` (loadWhyState, saveWhyState, updateWhyPrimary, regenerateWhyShort)
- Create: `src/features/why/whyFormatter.ts` (centralizes: deriveWidgetSafeWhyShort, normalizeWhyText, validateWhyLength)
- Modal: `app/modal/edit-why.tsx` (renamed from reason-editor)
- Create: `WhyEditorCard.tsx`
- Live preview of widget-safe short version in editor

**Files:**
- Create: `src/features/why/whyModel.ts`
- Create: `app/modal/reason-editor.tsx`

Create/update vision. Validates widget-safe length (42 chars). Updates payload snapshot.

```bash
git commit -m "feat(K2.1): why editor with widget-safe text validation"
```

---

## Phase L — Settings + Privacy (parallelizable after D)

---

### Task 45: L1.1 — Settings screen + notification controls

> **Claude prompt:** See Appendix B, Ticket 44 (UI) + Ticket 45 (wiring)

**Senior Review (UI):** Clean IA (not too many hidden screens)? Destructive action separated? UI-only boundary respected?
**Senior Review (Wiring):** Settings screen doesn't call services directly? Delete local data is honest (no fake "delete all server data" claims)? Reminder reschedule stays idempotent?

**Additional from prompt pack — split into UI + wiring:**
- Create: `SettingsSection.tsx`, `SettingsRow.tsx`, `SettingsToggleRow.tsx`, `TimePickerRow.tsx`, `FeedbackComposer.tsx`
- Create: `src/features/settings/actions.ts` (action layer: updateReminderTimes, toggleAnalyticsConsent, submitFeedback, restorePurchases, deleteLocalAppData, getSettingsViewModel)
- Create: `src/features/settings/privacy.ts`
- Sections: Profile & Why, Reminders, Privacy, Premium, Support, Legal, App version
- Delete local data: clear profile/streak/checkins/focus/analytics queue, route to onboarding. Do NOT claim server deletion.

**Files:**
- Create: `app/(main)/settings.tsx`

Edit name, why, reminder times, toggle haptics, toggle analytics.

```bash
git commit -m "feat(L1.1): settings screen with notification and analytics controls"
```

---

### Task 46: L1.2 — Feedback form → Supabase

**Files:**
- Modify: `app/(main)/settings.tsx` (add feedback section)

Submit bug/feature feedback. Validates non-empty. Offline-safe queue.

```bash
git commit -m "feat(L1.2): feedback form with Supabase insert"
```

---

### Task 47: L1.3 — Privacy + restore purchases + legal

**Files:**
- Modify: `app/(main)/settings.tsx`

Analytics toggle, delete local data (with "Are you sure?" confirmation), restore purchases button, privacy policy / terms links, app version display.

```bash
git commit -m "feat(L1.3): privacy controls, restore purchases, legal links"
```

---

## Phase M — Polish + Release

---

### Task 48: M1.1 — Motion tuning

> **Claude prompt:** See Appendix B, Ticket 47

**Senior Review:** Motion is centralized (not random durations everywhere)? Vela is calm, not distracting? Reduced-motion is honored in actual components?

**Additional from prompt pack:**
- Create: `src/ui/motion/tokens.ts` (durations, easing, scale/pulse amplitudes, reduced-motion variants)
- Create: `src/ui/motion/useReducedMotion.ts`
- Create: `docs/motion-guidelines.md` (principles, when to animate, forbidden patterns)
- Vela states: idle, pledge_success, checkin_yes, at_risk/missed, milestone_unlock, focus_guarding
- Create: `ConfettiBurst.tsx` (minimal, reduced-motion aware)

Tune all animations to "95% calm / 5% delight." Test reduced motion support (`AccessibilityInfo.isReduceMotionEnabled`). No constant flicker.

```bash
git commit -m "polish(M1.1): motion tuning — 95% calm, 5% delight"
```

---

### Task 49: M1.2 — Accessibility pass

> **Claude prompt:** See Appendix B, Ticket 46

**Senior Review:** Accessibility labels are useful (not generic "button")? Reduced-motion support is real, not just TODOs? No visual regressions from font scaling?

**Additional from prompt pack:**
- Create: `src/ui/theme/accessibility.ts`
- Create: `docs/accessibility-checklist.md` (VoiceOver basics, Dynamic Type, contrast, motion reduction, keyboard nav)
- Decorative visuals should not be focusable
- Test: no accidental accessibility labels on decorative-only elements

Labels, touch targets (44pt minimum), contrast ratios, basic Dynamic Type support. Prioritize: Home, Check-in, Onboarding, Paywall, Settings.

```bash
git commit -m "polish(M1.2): accessibility pass — labels, targets, contrast"
```

---

### Task 50: M2.1 — Debug screens + feature flags

> **Claude prompt:** See Appendix B, Ticket 48

**Senior Review:** Debug tools cannot leak into production? Feature flags are typed and centralized? Debug actions reuse real action layers where possible?

**Additional from prompt pack:**
- Create: `src/core/config/featureFlags.ts` + `env.ts`
- Create: `src/features/debug/debugActions.ts` + `mockData.ts`
- Flags: enableFocusBlocks, enableInsights, enableWidgets, enablePremiumTeasers, enableRetroCheckin, enableDebugScreens, useMockEntitlements (dev only), forcePaywallTrigger (dev only), forceReducedMotion (dev only)
- Create: `docs/debug-tools.md`
- Test: debug route guard in production mode

**Files:**
- Create: `app/debug/events.tsx`
- Create: `app/debug/flags.tsx`
- Create: `app/debug/widget-preview.tsx`
- Create: `src/core/featureFlags/flags.ts`
- Create: `src/core/featureFlags/resolver.ts`

Simulate premium, inspect event queue, reset onboarding/streak, trigger widget preview. Hidden from production builds.

```bash
git commit -m "feat(M2.1): debug screens with feature flag controls"
```

---

### Task 51: M2.2 — Release checklist + preflight script

> **Claude prompt:** See Appendix B, Ticket 49

**Senior Review:** Preflight catches real mistakes (not just style checks)? QA matrix includes edge cases (retro, offline, timezone)? No secrets printed by scripts?

**Additional from prompt pack:**
- Create: `scripts/release-preflight.mjs` + `scripts/check-env-release.mjs`
- Create: `docs/qa-test-matrix.md` (comprehensive: onboarding paths, pledge/check-in edges, retro, milestones, focus timer bg/resume, paywall, widget states, settings, offline, timezone)
- Create: `docs/release-notes-template.md`
- Preflight checks: env vars, sources.lock.json, banned claims, version, legal URLs, no debug flags, no placeholder bundle IDs, widget App Group ID

**Files:**
- Create: `scripts/release-checklist.mjs`
- Create: `docs/release-checklist.md`

Script checks: app version bumped, legal URLs reachable, no banned copy claims, no debug flags enabled in production, required env vars set.

```bash
git commit -m "feat(M2.2): release preflight script and checklist"
```

---

## Phase N — Pre-Launch

---

### Task 52: N1.1 — App Store assets

> **Claude prompt:** See Appendix B, Ticket 50

**Senior Review:** Metadata matches actual features (no overclaiming)? Privacy mapping is honest and specific? Reviewer notes make review easier, not longer?

**Additional from prompt pack — this expands into a full compliance pack:**
- Create: `docs/appstore/metadata-template.md` (name, subtitle, description, keywords, promotional text, what's new)
- Create: `docs/appstore/privacy-disclosure-mapping.md` (maps local data, analytics, purchases, feedback to App Privacy entries)
- Create: `docs/appstore/reviewer-notes-template.md` (core behavior, permission timing, free core, premium summary, test instructions)
- Create: `docs/appstore/subscription-copy-checklist.md` (pricing visible, trial disclosure, restore visible, continue free visible, terms links)
- Create: `docs/appstore/rejection-response-playbook.md` (templates for: privacy mismatch, permission timing, subscription UI, "functionality unclear", widget confusion)
- Create: `docs/appstore/screenshots-shotlist.md` (exact screenshot list per screen, device targets, dark-mode consistency)
- Create: `scripts/check-appstore-readiness.mjs` (privacy/legal URLs, notification strings, no placeholder metadata, version set, subscription links, debug disabled)

Screenshots (6.7" iPhone 15 Pro Max + 6.5" iPhone 11 Pro Max). App icon. Description with ASO keywords. Category: Health & Fitness. Age rating: 4+. App Privacy section (no tracking, analytics data disclosed).

**Keywords:** dopamine detox, quit scrolling, digital detox, phone addiction, brain rot, dopamine fast

**Title:** "Unplugged: Dopamine Detox Tracker"
**Subtitle:** "Daily Pledge & Streak Counter"

```bash
git commit -m "feat(N1.1): App Store metadata and screenshots"
```

---

### Task 53: N1.2 — Landing page (1-hour build)

Next.js or simple HTML. AI-generated. Hero: "Take back your attention" + iPhone mockup + App Store download CTA. 3 feature cards. Deploy to Vercel.

```bash
git commit -m "feat(N1.2): landing page deployed to Vercel"
```

---

### Task 54: N1.3 — Legal docs

Privacy Policy + Terms of Use generated via ChatGPT. Host at `[domain]/privacy` and `[domain]/terms`. Not lawyer-reviewed but launch-safe.

```bash
git commit -m "feat(N1.3): privacy policy and terms of use"
```

---

### Task 55: N1.4 — App Store submission

```bash
eas build --platform ios
```

Upload via Apple Transporter (faster than free-tier queue). Fill App Store Connect metadata. Submit for review.

**Rejection handling:** If rejected for Privacy Policy mismatch, uncheck "tracking" in App Privacy if only using anonymous analytics. Resubmit with polite explanatory note. Expected review: 24-48 hours.

```bash
git commit -m "feat(N1.4): v1.0.0 submitted to App Store"
```

---

## Appendix: Claude Prompt Templates

### Bootstrap (once per module)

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

### Feature

```
Implement the feature exactly as specified below.
Feature: [FEATURE SPEC]
Constraints: Keep UX calm/minimal, use typed contracts, add analytics events from canonical taxonomy only, add unit tests, no new dependencies, preserve free vs premium gating rules.
Return: 1) Plan 2) Code changes 3) Tests 4) QA checklist 5) Blockers
```

### Native Widget

```
Implement or modify ONLY the iOS WidgetKit integration.
Hard constraints: Do not change product UI screens, no purchase flows in widget extension, widget reads shared App Group payload only, premium gating is display-only.
Return: File-by-file changes, entitlement changes, build/test steps, rollback plan.
```

### Bugfix

```
Fix the bug with minimal diff. Bug: [PASTE ERROR + REPRO]
Rules: Root-cause first, no broad refactors, add regression test.
Return: 1) Root cause 2) Patch 3) Test 4) QA steps
```

### Copy-writing

```
Write in-app copy for Unplugged.
Tone: calm, grounded, premium, encouraging, never shaming, no medical guarantees.
If using science facts: cite from /docs/copy-claims-register.md. If no source exists, do not claim it as fact.
Return: 3 variants (short / medium / premium-focused)
```

---

## Appendix A: Ticket-to-Task Mapping (Prompt Pack Reference)

The full paste-ready Claude prompts for each ticket are in:
**`docs/plans/senior-dev prompt pack.txt`** (4,876 lines, 50 tickets)

Always paste the **Bootstrap Header** (see Execution Rules section above) before each ticket prompt.

| Task | Ticket ID | Prompt Pack Ticket # | Phase |
|------|-----------|---------------------|-------|
| 1 | A1.1 | Ticket 1 | A — Foundations |
| 2 | A1.2 | Ticket 2 | A — Foundations |
| 3 | A1.3 | Ticket 3 | A — Foundations |
| 4 | A2.1 | Ticket 4 | A — Foundations |
| 5 | A2.2 | Ticket 5 | A — Foundations |
| 6 | A2.3 | Ticket 6 | A — Foundations |
| 7 | B1.1 | Ticket 7 | B — Core Engine |
| 8 | B1.2 | Ticket 8 | B — Core Engine |
| 9 | B1.3 | Ticket 9 | B — Core Engine |
| 10 | B2.1 | Ticket 11 | B — Core Engine |
| 11 | B2.2 | Ticket 12 | B — Core Engine |
| 12 | B2.3 | Ticket 13 | B — Core Engine |
| 13 | C1.1 | Ticket 10 | C — Onboarding |
| 14 | C1.2 | Ticket 14 | C — Onboarding |
| 15 | C1.3 | Ticket 15 | C — Onboarding |
| 16 | D1.1 | Ticket 16 | D — Home + Check-in |
| 17 | D1.2 | Ticket 17 | D — Home + Check-in |
| 18 | D2.1 | Ticket 18 | D — Home + Check-in |
| 19 | D2.2 | Ticket 19 | D — Home + Check-in |
| 20 | D2.3 | Ticket 20 | D — Home + Check-in |
| 21 | E1.1 | Ticket 21 | E — Milestones |
| 22 | E1.2 | Ticket 22 | E — Milestones |
| 23 | E1.3 | Ticket 23 | E — Milestones |
| 24 | F1.1 | Ticket 24 | F — Progressive Setup |
| 25 | F1.2 | Ticket 25 | F — Progressive Setup |
| 26 | G1.1 | Ticket 26 | G — Focus Blocks |
| 27 | G1.2 | Ticket 27 | G — Focus Blocks |
| 28 | G1.3 | (within Ticket 27) | G — Focus Blocks |
| 29 | H1.1 | Ticket 28 | H — Analytics |
| 30 | H1.2 | Ticket 29 | H — Analytics |
| 31 | H2.1 | Ticket 30 | H — Analytics |
| 32 | H2.2 | Ticket 31 | H — Analytics |
| 33 | I1.1 | Ticket 32 | I — Premium |
| 34 | I1.2 | Ticket 33 | I — Premium |
| 35 | I2.1 | Ticket 34 | I — Premium |
| 36 | I2.2 | Ticket 35 | I — Premium |
| 37 | J1.1 | Ticket 36 | J — Widgets |
| 38 | J1.2 | Ticket 37 | J — Widgets |
| 39 | J2.1 | Ticket 38 | J — Widgets |
| 40 | J2.2 | Ticket 39 | J — Widgets |
| 41 | J2.3 | Ticket 40 | J — Widgets |
| 42 | K1.1 | Ticket 41 | K — Insights |
| 43 | K1.2 | Ticket 42 | K — Insights |
| 44 | K2.1 | Ticket 43 | K — Insights |
| 45 | L1.1 | Ticket 44 (UI) + 45 (wiring) | L — Settings |
| 46 | L1.2 | (within Ticket 45) | L — Settings |
| 47 | L1.3 | (within Ticket 45) | L — Settings |
| 48 | M1.1 | Ticket 47 | M — Polish |
| 49 | M1.2 | Ticket 46 | M — Polish |
| 50 | M2.1 | Ticket 48 | M — Polish |
| 51 | M2.2 | Ticket 49 | N — Pre-Launch |
| 52 | N1.1 | Ticket 50 | N — Pre-Launch |
| 53 | N1.2 | (no prompt pack ticket) | N — Pre-Launch |
| 54 | N1.3 | (no prompt pack ticket) | N — Pre-Launch |
| 55 | N1.4 | (no prompt pack ticket) | N — Pre-Launch |

---

## Appendix B: PR Review Checklist (from design doc)

### Architecture
- [ ] Business logic in UI? (reject)
- [ ] New dependencies added? (reject unless approved)
- [ ] Duplicate existing helpers? (reject)
- [ ] Bypassed storage/analytics wrappers? (reject)

### Product
- [ ] Maintains "celebration, not punishment" tone?
- [ ] Free core still strong?
- [ ] Premium value clear but not coercive?
- [ ] Evening return loop improved or weakened?

### Policy
- [ ] Forced permission pattern? (reject)
- [ ] Fake science or absolute claims? (reject)
- [ ] Premium gating on Apple capability access? (reject)

### Quality
- [ ] Tests present and meaningful?
- [ ] Edge cases handled?
- [ ] Analytics events correct?
- [ ] Offline path safe?
