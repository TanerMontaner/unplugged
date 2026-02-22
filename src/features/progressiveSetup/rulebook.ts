/**
 * Progressive setup rulebook — data-driven prompt rules.
 *
 * Each rule defines when a setup prompt should appear.
 * Rules are evaluated by priority (lower = higher priority).
 * The engine picks the first matching rule.
 *
 * Pure data. No storage, no UI, no Date.now().
 */
import type { SetupEngineInput, ProgressiveSetupPrompt } from "./contracts";

export type PromptRule = ProgressiveSetupPrompt & {
  /** Minimum days since install before this rule can fire. */
  minDaysSinceInstall: number;
  /** Minimum streak count required. */
  minStreak: number;
  /** Audience: "free" | "premium" | "all". */
  audience: "free" | "premium" | "all";
  /** Condition function: returns true if the prompt is relevant (user hasn't done it yet). */
  condition: (input: SetupEngineInput) => boolean;
  /** Route target when accepted. */
  acceptRoute: string;
};

/**
 * Rulebook — ordered by priority (ascending = higher priority first).
 *
 * Design doc Section 6 stages:
 *   Stage 1 (Day 1-2): Add reminder times
 *   Stage 2 (Day 3+): Suggest one app/category to watch
 *   Stage 3 (Day 3+): Refine your why
 *   Stage 4 (Day 5+): Suggest Monk Mode preset
 *   Stage 5 (Day 7+): Introduce 90-min Focus Block
 *   Stage 6 (Week 2+): Suggest Vela Vision Widget (premium teaser)
 *   Stage 7 (Ongoing): Weekly check-in with dynamic reconfiguration
 */
export const RULEBOOK: readonly PromptRule[] = [
  {
    id: "reminder_setup",
    type: "reminder_setup",
    priority: 10,
    minDaysSinceInstall: 1,
    minStreak: 0,
    audience: "all",
    title: "Stay on track",
    body: "Want a gentle reminder each morning and evening? It takes 10 seconds.",
    ctaLabel: "Set reminder",
    premiumRelated: false,
    snoozable: true,
    dismissible: true,
    condition: (input) => !input.hasReminders,
    acceptRoute: "/(main)/settings",
  },
  {
    id: "refine_why",
    type: "reminder_setup", // reuses type for category grouping
    priority: 20,
    minDaysSinceInstall: 3,
    minStreak: 2,
    audience: "all",
    title: "Refine your why",
    body: "Your reason for unplugging can evolve. Want to update it?",
    ctaLabel: "Update my why",
    premiumRelated: false,
    snoozable: true,
    dismissible: true,
    condition: (input) => input.hasWhySet && input.daysSinceInstall >= 3,
    acceptRoute: "/modal/why-editor",
  },
  {
    id: "distraction_app",
    type: "distraction_app",
    priority: 25,
    minDaysSinceInstall: 3,
    minStreak: 2,
    audience: "all",
    title: "Name your biggest distraction",
    body: "Pick one app you reach for most. We'll help you practice with it this week.",
    ctaLabel: "Choose an app",
    premiumRelated: false,
    snoozable: true,
    dismissible: true,
    condition: (input) => input.daysSinceInstall >= 3 && input.streakCount >= 2,
    acceptRoute: "/(main)/focus-block",
  },
  {
    id: "monk_mode_preset",
    type: "monk_mode_preset",
    priority: 30,
    minDaysSinceInstall: 5,
    minStreak: 3,
    audience: "all",
    title: "Try a focus preset",
    body: "Study, Work, or Wind-down — pick a mode that fits your day.",
    ctaLabel: "See presets",
    premiumRelated: false,
    snoozable: true,
    dismissible: true,
    condition: (input) => input.daysSinceInstall >= 5 && input.streakCount >= 3,
    acceptRoute: "/(main)/focus-block",
  },
  {
    id: "focus_block_intro",
    type: "focus_block_intro",
    priority: 40,
    minDaysSinceInstall: 7,
    minStreak: 5,
    audience: "all",
    title: "Try a 90-minute focus block",
    body: "Research suggests deep work happens in 90-minute cycles. Ready to try one?",
    ctaLabel: "Start a focus block",
    premiumRelated: false,
    snoozable: true,
    dismissible: true,
    condition: (input) => !input.hasFocusBlock && input.focusSessionsCompleted === 0,
    acceptRoute: "/(main)/focus-block",
  },
  {
    id: "widget_intro",
    type: "widget_intro",
    priority: 50,
    minDaysSinceInstall: 14,
    minStreak: 7,
    audience: "all",
    title: "Keep Vela on your home screen",
    body: "Add the Vela Vision widget to see your streak and why at a glance.",
    ctaLabel: "Learn more",
    premiumRelated: true,
    snoozable: true,
    dismissible: true,
    condition: (input) => !input.hasWidget,
    acceptRoute: "/modal/paywall",
  },
  {
    id: "weekly_checkin",
    type: "weekly_checkin",
    priority: 60,
    minDaysSinceInstall: 21,
    minStreak: 7,
    audience: "all",
    title: "Weekly reflection",
    body: "How's your practice going? Take a moment to check in with yourself.",
    ctaLabel: "Reflect",
    premiumRelated: false,
    snoozable: true,
    dismissible: true,
    condition: (input) => input.daysSinceInstall >= 21 && input.streakCount >= 7,
    acceptRoute: "/modal/why-editor",
  },
] as const;
