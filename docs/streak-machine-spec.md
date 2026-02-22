# Unplugged — Streak Machine Specification

> Formal specification for the streak state machine.
> Implementation: `src/features/pledge/streakMachine.ts`

## State Shape

```typescript
type DailyStatus = "unpledged" | "pledged" | "checked_yes" | "checked_no";

type StreakState = {
  streakCount: number;
  bestStreak: number;
  lastPledgeLocalDate?: string;       // YYYY-MM-DD in user locale
  lastCheckinLocalDate?: string;
  todayStatus: DailyStatus;
  freezeTokensRemaining: number;      // premium feature
  pendingRetroCheckinForDate?: string;
  graceWindowEndsAtISO?: string;
  version: 1;
};
```

## Daily State Transitions

```
unpledged → pledged       (takePledge)
pledged → checked_yes     (submitCheckinYes)
pledged → checked_no      (submitCheckinNo)
```

## Actions

### takePledge(state, context) → { nextState, result }
- **Precondition:** todayStatus === "unpledged" AND localDate !== lastPledgeLocalDate
- **Effect:** todayStatus = "pledged", lastPledgeLocalDate = today
- **Rejection:** "already_pledged" if pledged today

### submitCheckinYes(state, context) → { nextState, result }
- **Precondition:** todayStatus === "pledged"
- **Effect:** todayStatus = "checked_yes", streakCount++, update bestStreak if new max, lastCheckinLocalDate = today
- **Rejection:** "checkin_not_allowed" if not pledged, "already_checked_in" if already checked

### submitCheckinNo(state, context) → { nextState, result }
- **Precondition:** todayStatus === "pledged"
- **Effect:** todayStatus = "checked_no", streak resets to 0 (unless freeze token used), lastCheckinLocalDate = today
- **Rejection:** same as Yes

### advanceDay(state, context) → StreakState
- **Purpose:** Reset todayStatus when calendar day changes
- **Effect:** todayStatus = "unpledged", streak count preserved
- **Note:** Call this when the app detects a new local date

### applyMissedDayTransition(state, context) → { nextState, result }
- **Purpose:** Detect and handle multi-day gaps (user didn't open app)
- **Precondition:** gap between lastCheckinLocalDate and currentLocalDate >= 2
- **Effect:** streakCount = 0, bestStreak preserved
- **No-op:** If gap is 0-1 days (no miss detected)

### consumeFreezeToken(state) → { nextState, result }
- **Precondition:** freezeTokensRemaining > 0
- **Effect:** freezeTokensRemaining--, streak preserved
- **Rejection:** "no_tokens" if no tokens available

## Result Codes

| Code | Meaning |
|------|---------|
| `ok` | Action succeeded |
| `already_pledged` | Pledge attempted but already pledged today |
| `checkin_not_allowed` | Check-in attempted without active pledge |
| `already_checked_in` | Duplicate check-in for same day |
| `no_tokens` | Freeze token attempted with 0 remaining |
| `wrong_status` | Action not valid for current todayStatus |

## Invalid Transitions (safe no-ops)

| Attempted Action | Current Status | Result Code |
|-----------------|---------------|-------------|
| `takePledge` | `pledged` / `checked_*` | `already_pledged` |
| `submitCheckin` | `unpledged` | `checkin_not_allowed` |
| `submitCheckin` | `checked_yes` / `checked_no` | `already_checked_in` |
| `consumeFreezeToken` | tokens = 0 | `no_tokens` |

## Milestones

Checked on check-in "yes": **7, 14, 30, 60, 90, 180, 365**.
Returned in `meta.milestoneReached` when streak count exactly matches.

## Rules

1. **One pledge per local day** — uses local date key, not UTC
2. **One check-in per local day** — duplicate submissions are safe no-ops
3. **Grace window** — configurable (default 2 hours after reminder time). If missed evening, user can still check in during grace period.
4. **Retro check-in** — if user missed yesterday and opens app today (before cutoff), they get a one-time prompt to close yesterday's loop. Max 1 day lookback.
5. **Timezone safety** — all date comparisons use local date keys. Timezone changes handled by re-resolving local date on app foreground.
6. **"Not really" outcome** — no shame. Streak resets unless freeze token used.
7. **Freeze tokens** — premium feature. Limited count. Preserves streak on miss.
8. **Best streak tracking** — updated on every successful check-in.

## Invariants

- `streakCount >= 0`
- `bestStreak >= streakCount`
- `todayStatus` transitions are one-way within a day
- State is a plain serializable object (JSON-safe)
