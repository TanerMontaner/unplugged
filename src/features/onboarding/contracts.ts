/**
 * Onboarding feature contracts.
 * Types, step order, and function signatures — no implementation.
 */
import type { OnboardingProgress, OnboardingStep } from "../../types";

/** V2 onboarding flow: 15 steps in order. */
export const STEP_ORDER_V2: OnboardingStep[] = [
  "welcome",
  "detox_targets",
  "time_lost",
  "life_impact",
  "prior_attempts",
  "why",
  "name",
  "personal_plan",
  "science_benefits",
  "challenge_length",
  "commitment",
  "paywall",
  "first_pledge",
  "reminder_time",
  "complete",
];

/** Onboarding state operations. */
export type OnboardingStateOps = {
  getProgress: () => Promise<OnboardingProgress>;
  saveProgress: (progress: OnboardingProgress) => Promise<void>;
  advanceStep: (step: OnboardingStep) => Promise<OnboardingProgress>;
  resetOnboarding: () => Promise<void>;
  isCompleted: () => Promise<boolean>;
};
