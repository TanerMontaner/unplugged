/**
 * Progressive Setup feature contracts.
 * Function signatures only — no implementation.
 */

export type ProgressivePromptType =
  | "reminder_setup"
  | "distraction_app"
  | "monk_mode_preset"
  | "strict_mode_intro"
  | "focus_block_intro"
  | "widget_intro"
  | "weekly_checkin";

export type ProgressiveSetupPrompt = {
  id: string;
  type: ProgressivePromptType;
  priority: number; // lower = higher priority
  title: string;
  body: string;
  ctaLabel: string;
  premiumRelated: boolean;
  snoozable: boolean;
  dismissible: boolean;
};

export type PromptState = {
  dismissed: boolean;
  snoozedUntilISO?: string;
  acceptedAtISO?: string;
  shownCount: number;
};

export type ProgressiveSetupState = {
  promptStates: Record<string, PromptState>;
  lastPromptShownAtISO?: string;
};

/** Inputs for the progressive setup engine. */
export type SetupEngineInput = {
  streakCount: number;
  missCount: number;
  daysSinceInstall: number;
  isPremium: boolean;
  hasReminders: boolean;
  hasWidget: boolean;
  hasFocusBlock: boolean;
  hasWhySet: boolean;
  todayCheckinStatus: string;
  lastCheckinResult?: "yes" | "no";
  focusSessionsCompleted: number;
};

/** Full context passed to the engine, including state and current time. */
export type ProgressiveEngineContext = {
  input: SetupEngineInput;
  state: ProgressiveSetupState;
  nowISO: string;
};

/** Result of evaluating the engine. */
export type ProgressiveEngineResult = {
  prompt: ProgressiveSetupPrompt | null;
  reason: string;
};
