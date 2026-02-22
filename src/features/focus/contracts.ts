/**
 * Focus Blocks feature contracts.
 * Function signatures only — no implementation.
 */
import type { FocusSession, FocusTargetKind } from "../../types";

export type FocusPreset = {
  id: string;
  label: string;
  minutes: number;
  isPremium: boolean;
  isRecommended: boolean;
  targetKind: FocusTargetKind;
  modeType: "time"; // extensible: "words" later
};

export type FocusSessionAction =
  | "start"
  | "pause"
  | "resume"
  | "complete"
  | "cancel"
  | "interrupt";

export type FocusSessionTransitionResult = {
  nextSession: FocusSession;
  resultCode: "ok" | "invalid_transition";
};

/** Context passed to session engine actions. */
export type FocusSessionContext = {
  currentISO: string;
};

/** Status snapshot for UI display. */
export type FocusSessionStatusSnapshot = {
  elapsedMinutes: number;
  remainingMinutes: number;
  isExpired: boolean;
};
