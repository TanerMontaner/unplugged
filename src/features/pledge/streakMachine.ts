/**
 * Streak state machine — THE backbone of Unplugged.
 *
 * Pure functions only. No storage, no UI, no Date.now().
 * All date/time context is passed explicitly via StreakActionContext.
 */
import type { StreakState } from "../../types";
import type { StreakActionContext, StreakActionResult } from "./contracts";
import { daysBetween } from "../../utils/date";

const MILESTONES = [7, 14, 30, 60, 90, 180, 365] as const;

export function createInitialStreak(): StreakState {
  return {
    streakCount: 0,
    bestStreak: 0,
    todayStatus: "unpledged",
    freezeTokensRemaining: 0,
    version: 1,
  };
}

export function takePledge(
  state: StreakState,
  context: StreakActionContext,
): StreakActionResult {
  if (state.lastPledgeLocalDate === context.currentLocalDate) {
    return { nextState: state, resultCode: "already_pledged" };
  }
  if (
    state.todayStatus === "checked_yes" ||
    state.todayStatus === "checked_no"
  ) {
    return { nextState: state, resultCode: "already_pledged" };
  }

  return {
    nextState: {
      ...state,
      todayStatus: "pledged",
      lastPledgeLocalDate: context.currentLocalDate,
    },
    resultCode: "ok",
  };
}

export function submitCheckin(
  state: StreakState,
  context: StreakActionContext,
  answer: "yes" | "no",
): StreakActionResult {
  if (state.todayStatus === "unpledged") {
    return { nextState: state, resultCode: "checkin_not_allowed" };
  }
  if (
    state.todayStatus === "checked_yes" ||
    state.todayStatus === "checked_no"
  ) {
    return { nextState: state, resultCode: "already_checked_in" };
  }

  const prevStreak = state.streakCount;

  if (answer === "yes") {
    const newStreak = state.streakCount + 1;
    const newBest = Math.max(state.bestStreak, newStreak);
    const milestone = MILESTONES.find((m) => m === newStreak);

    return {
      nextState: {
        ...state,
        todayStatus: "checked_yes",
        lastCheckinLocalDate: context.currentLocalDate,
        streakCount: newStreak,
        bestStreak: newBest,
      },
      resultCode: "ok",
      meta: {
        streakChanged: true,
        bestStreakUpdated: newBest > state.bestStreak,
        milestoneReached: milestone,
      },
    };
  }

  // answer === "no"
  return {
    nextState: {
      ...state,
      todayStatus: "checked_no",
      lastCheckinLocalDate: context.currentLocalDate,
      streakCount: 0,
      bestStreak: state.bestStreak,
    },
    resultCode: "ok",
    meta: {
      streakChanged: prevStreak !== 0,
    },
  };
}

/**
 * Advance to a new day — resets todayStatus to unpledged.
 * Call this when the calendar day changes.
 */
export function advanceDay(
  state: StreakState,
  _context: StreakActionContext,
): StreakState {
  return {
    ...state,
    todayStatus: "unpledged",
  };
}

/**
 * Apply a missed-day transition.
 * If there's a gap of 2+ days since last check-in, reset streak.
 * If last check-in was yesterday or today, streak is intact.
 */
export function applyMissedDayTransition(
  state: StreakState,
  context: StreakActionContext,
): StreakActionResult {
  if (!state.lastCheckinLocalDate) {
    // Never checked in — nothing to miss
    return { nextState: state, resultCode: "ok" };
  }

  const gap = daysBetween(state.lastCheckinLocalDate, context.currentLocalDate);

  // gap of 0 or 1 means today or yesterday — no miss
  if (gap !== null && gap <= 1) {
    return { nextState: state, resultCode: "ok" };
  }

  // Gap of 2+ days — streak is broken
  return {
    nextState: {
      ...state,
      streakCount: 0,
    },
    resultCode: "ok",
    meta: {
      streakChanged: state.streakCount !== 0,
    },
  };
}

/**
 * Consume a freeze token (premium feature, hook-ready).
 * Preserves streak through a missed day.
 */
export function consumeFreezeToken(state: StreakState): StreakActionResult {
  if (state.freezeTokensRemaining <= 0) {
    return { nextState: state, resultCode: "no_tokens" };
  }

  return {
    nextState: {
      ...state,
      freezeTokensRemaining: state.freezeTokensRemaining - 1,
    },
    resultCode: "ok",
  };
}
