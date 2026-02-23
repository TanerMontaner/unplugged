/**
 * Onboarding selectors — pure functions over OnboardingProgress.
 * No storage, no side effects.
 */
import type { OnboardingProgress, OnboardingStep } from "../../types";
import { deriveWidgetSafeWhyShort } from "../why/whyFormatter";
import { STEP_ORDER_V2 } from "./contracts";

const STEP_ORDER: readonly OnboardingStep[] = STEP_ORDER_V2;

/** True only when all required fields are set AND completed flag is true. */
export function isOnboardingComplete(progress: OnboardingProgress): boolean {
  return (
    progress.completed &&
    progress.whySet &&
    progress.firstPledgeTaken
  );
}

/** True when why is collected and first pledge has not been taken yet. */
export function isReadyForFirstPledge(progress: OnboardingProgress): boolean {
  return progress.whySet && !progress.firstPledgeTaken;
}

/** True when first pledge taken and reminders not yet configured. */
export function isReadyForReminderSetup(progress: OnboardingProgress): boolean {
  return progress.firstPledgeTaken && !progress.reminderTimeSet;
}

/** Truncate why to widget-safe short preview. Returns undefined if empty. */
export function getWhyPreviewShort(why: string | undefined): string | undefined {
  if (!why || why.trim().length === 0) return undefined;
  return deriveWidgetSafeWhyShort(why);
}

/** Returns the next step in the onboarding flow, or undefined if at the end. */
export function getNextOnboardingStep(
  current: OnboardingStep,
): OnboardingStep | undefined {
  const idx = STEP_ORDER.indexOf(current);
  if (idx === -1 || idx === STEP_ORDER.length - 1) return undefined;
  return STEP_ORDER[idx + 1];
}

// --- Progress bar helpers ---

const PROGRESS_PERCENTAGES: Record<OnboardingStep, number> = {
  welcome: 0.10,
  detox_targets: 0.18,
  time_lost: 0.28,
  life_impact: 0.38,
  prior_attempts: 0.48,
  why: 0.58,
  name: 0.65,
  personal_plan: 0.72,
  science_benefits: 0.80,
  challenge_length: 0.85,
  commitment: 0.90,
  paywall: 0,
  first_pledge: 0.95,
  reminder_time: 0.98,
  complete: 1.0,
};

export function getOnboardingProgressPercent(step: OnboardingStep): number {
  return PROGRESS_PERCENTAGES[step];
}

type ProgressSection = "about_you" | "your_plan" | "get_started";

const SECTION_MAP: Record<OnboardingStep, ProgressSection> = {
  welcome: "about_you",
  detox_targets: "about_you",
  time_lost: "about_you",
  life_impact: "about_you",
  prior_attempts: "about_you",
  why: "your_plan",
  name: "your_plan",
  personal_plan: "your_plan",
  science_benefits: "your_plan",
  challenge_length: "get_started",
  commitment: "get_started",
  paywall: "get_started",
  first_pledge: "get_started",
  reminder_time: "get_started",
  complete: "get_started",
};

export function getProgressSection(step: OnboardingStep): ProgressSection {
  return SECTION_MAP[step];
}
