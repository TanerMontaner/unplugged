/**
 * Canonical analytics event catalog — single source of truth.
 * All event names are defined here. No ad hoc event strings elsewhere.
 * Event names must match docs/event-taxonomy.md.
 */

/**
 * All analytics event names as a const object.
 * UI code must import from here — never use raw strings.
 */
export const ANALYTICS_EVENTS = {
  // App lifecycle
  app_opened: "app_opened",

  // Onboarding
  onboarding_step_viewed: "onboarding_step_viewed",
  onboarding_completed: "onboarding_completed",

  // Why / Vision
  why_created: "why_created",
  why_updated: "why_updated",

  // Core loop
  pledge_taken: "pledge_taken",
  evening_checkin_submitted: "evening_checkin_submitted",
  streak_updated: "streak_updated",
  retro_checkin_prompt_shown: "retro_checkin_prompt_shown",

  // Milestones
  milestones_viewed: "milestones_viewed",
  milestone_share_initiated: "milestone_share_initiated",

  // Progressive setup
  progressive_prompt_shown: "progressive_prompt_shown",
  progressive_prompt_accepted: "progressive_prompt_accepted",
  progressive_prompt_snoozed: "progressive_prompt_snoozed",
  progressive_prompt_dismissed: "progressive_prompt_dismissed",

  // Focus blocks
  focus_block_started: "focus_block_started",
  focus_block_completed: "focus_block_completed",
  focus_block_interrupted: "focus_block_interrupted",
  focus_block_abandoned: "focus_block_abandoned",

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

  // Premium / Paywall
  paywall_shown: "paywall_shown",
  paywall_closed: "paywall_closed",
  trial_started: "trial_started",
  purchase_completed: "purchase_completed",
  purchase_failed: "purchase_failed",
  purchase_restored: "purchase_restored",
  premium_feature_tapped: "premium_feature_tapped",

  // Widgets
  widget_opened: "widget_opened",
  widget_unlock_viewed: "widget_unlock_viewed",
  widget_payload_updated: "widget_payload_updated",

  // Settings
  settings_viewed: "settings_viewed",
  settings_updated: "settings_updated",
  analytics_opt_in_changed: "analytics_opt_in_changed",

  // Feedback
  feedback_submitted: "feedback_submitted",
} as const;

/** Union type of all valid event names. */
export type AnalyticsEventName = keyof typeof ANALYTICS_EVENTS;

/** Set of all known event names for runtime validation. */
const KNOWN_EVENTS = new Set<string>(Object.keys(ANALYTICS_EVENTS));

/**
 * Typed payload definitions per event.
 * Events not listed here accept Record<string, unknown>.
 */
export type AnalyticsPayloadMap = {
  app_opened: Record<string, never>;
  onboarding_step_viewed: { step: string };
  onboarding_completed: Record<string, never>;
  why_created: { characterCount: number };
  why_updated: { characterCount: number };
  pledge_taken: { localDate: string };
  evening_checkin_submitted: { answer: "yes" | "no"; streakCount: number };
  streak_updated: { newCount: number; previousCount: number };
  retro_checkin_prompt_shown: { targetDate: string };
  milestones_viewed: Record<string, never>;
  milestone_share_initiated: { milestoneDay: number };
  progressive_prompt_shown: { promptId: string };
  progressive_prompt_accepted: { promptId: string };
  progressive_prompt_snoozed: { promptId: string };
  progressive_prompt_dismissed: { promptId: string };
  focus_block_started: { presetId: string; targetMinutes: number };
  focus_block_completed: {
    presetId: string;
    targetMinutes: number;
    actualMinutes: number;
    interruptions: number;
  };
  focus_block_interrupted: { presetId: string; interruptionNumber: number };
  focus_block_abandoned: { presetId: string; elapsedMinutes: number };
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
  paywall_recovery_shown: Record<string, never>;
  paywall_recovery_converted: { plan: string };
  paywall_recovery_dismissed: Record<string, never>;
  paywall_shown: { trigger: string };
  paywall_closed: { action: "dismissed" | "continued_free" };
  trial_started: Record<string, never>;
  purchase_completed: { plan: string };
  purchase_failed: { errorCode?: string };
  purchase_restored: Record<string, never>;
  premium_feature_tapped: { feature: string };
  widget_opened: Record<string, never>;
  widget_unlock_viewed: Record<string, never>;
  widget_payload_updated: Record<string, never>;
  settings_viewed: Record<string, never>;
  settings_updated: { setting: string; value: string };
  analytics_opt_in_changed: { enabled: boolean };
  feedback_submitted: { category: string };
};

/** Lightweight event envelope (before tracker attaches metadata). */
export type RawAnalyticsEvent = {
  eventName: AnalyticsEventName;
  properties: Record<string, unknown>;
  eventVersion: number;
};

/**
 * Create a raw analytics event (pre-tracker metadata).
 * Does not validate payload shape — use validateAnalyticsPayload for that.
 */
export function createAnalyticsEvent<K extends AnalyticsEventName>(
  eventName: K,
  properties: AnalyticsPayloadMap[K],
): RawAnalyticsEvent {
  return {
    eventName,
    properties: properties as Record<string, unknown>,
    eventVersion: 1,
  };
}

/**
 * Validate that an event name is known.
 * Throws if the event name is not in the catalog.
 * Payload shape validation is type-level only (runtime-light).
 */
export function validateAnalyticsPayload(
  eventName: AnalyticsEventName,
  _properties: Record<string, unknown>,
): void {
  if (!KNOWN_EVENTS.has(eventName)) {
    throw new Error(`Unknown analytics event: ${eventName}`);
  }
}
