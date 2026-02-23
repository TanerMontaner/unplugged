/**
 * Widget payload types.
 * Shared between JS app and native Swift WidgetKit extension.
 * No runtime logic — types only.
 */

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

export type WidgetPayloadV1 = {
  version: 1;
  updatedAtISO: string;
  premiumUnlocked: boolean;
  firstName?: string;
  whyShort?: string; // max 42 chars
  velaState: VelaState;
  streakCount: number;
  pledgedToday: boolean;
  nextMilestone: number;
  currentPhaseLabel?: string;
};
