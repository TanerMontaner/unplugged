/**
 * Pledge/Streak feature contracts.
 * Function signatures only — no implementation.
 */
import type { StreakState, DailyCheckinRecord } from "../../types";

/** Context passed to streak machine actions (resolved externally). */
export type StreakActionContext = {
  currentLocalDate: string; // YYYY-MM-DD
  currentISO: string; // full ISO timestamp
};

/** Result of a streak machine action. */
export type StreakActionResult = {
  nextState: StreakState;
  resultCode:
    | "ok"
    | "already_pledged"
    | "checkin_not_allowed"
    | "already_checked_in"
    | "no_tokens"
    | "wrong_status";
  meta?: {
    streakChanged?: boolean;
    milestoneReached?: number;
    bestStreakUpdated?: boolean;
  };
};

/** Check-in eligibility result. */
export type CheckinEligibility = {
  allowed: boolean;
  reason:
    | "before_window"
    | "within_window"
    | "within_grace"
    | "retro_allowed"
    | "retro_expired"
    | "wrong_day"
    | "not_pledged"
    | "already_checked_in";
};

/** Pledge engine contract. */
export type PledgeSelection = {
  text: string;
  id: string;
  isPremium: boolean;
  source: "default" | "custom";
};

/** Check-in history (bounded). */
export type CheckinHistory = {
  records: DailyCheckinRecord[];
  maxRecords: number;
};
