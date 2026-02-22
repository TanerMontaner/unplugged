/**
 * Focus Blocks feature contracts.
 * Function signatures only — no implementation.
 */
import type { FocusSession, FocusSessionStatus, FocusTargetKind } from "../../types";

export type FocusPreset = {
  id: string;
  label: string;
  minutes: number;
  isPremium: boolean;
  targetKind: FocusTargetKind;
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

/** Default presets (free tier). */
export const FREE_FOCUS_PRESETS: readonly FocusPreset[] = [
  { id: "focus_25", label: "Quick Focus", minutes: 25, isPremium: false, targetKind: "time" },
  { id: "focus_45", label: "Deep Work", minutes: 45, isPremium: false, targetKind: "time" },
  { id: "focus_90", label: "Ultra Focus", minutes: 90, isPremium: false, targetKind: "time" },
] as const;
