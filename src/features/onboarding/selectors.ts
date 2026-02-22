/**
 * Onboarding selectors — pure functions over OnboardingProgress.
 * No storage, no side effects.
 */
import type { OnboardingProgress, OnboardingStep } from "../../types";
import { WHY_SHORT_MAX_LENGTH } from "../why/contracts";

const STEP_ORDER: readonly OnboardingStep[] = [
  "welcome",
  "why",
  "name",
  "first_pledge",
  "reminder_time",
  "complete",
] as const;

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
  if (!why || why.length === 0) return undefined;
  if (why.length <= WHY_SHORT_MAX_LENGTH) return why;
  return why.slice(0, WHY_SHORT_MAX_LENGTH - 1) + "…";
}

/** Returns the next step in the onboarding flow, or undefined if at the end. */
export function getNextOnboardingStep(
  current: OnboardingStep,
): OnboardingStep | undefined {
  const idx = STEP_ORDER.indexOf(current);
  if (idx === -1 || idx === STEP_ORDER.length - 1) return undefined;
  return STEP_ORDER[idx + 1];
}
