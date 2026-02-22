/**
 * Onboarding feature contracts.
 * Function signatures only — no implementation.
 */
import type { OnboardingProgress, OnboardingStep } from "../../types";

/** Onboarding state operations. */
export type OnboardingStateOps = {
  getProgress: () => Promise<OnboardingProgress>;
  saveProgress: (progress: OnboardingProgress) => Promise<void>;
  advanceStep: (step: OnboardingStep) => Promise<OnboardingProgress>;
  resetOnboarding: () => Promise<void>;
  isCompleted: () => Promise<boolean>;
};
