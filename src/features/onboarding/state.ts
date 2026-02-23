/**
 * Onboarding state — persistence layer.
 * Uses typed storage wrapper. Supports resume after interrupt.
 */
import type { OnboardingProgress, OnboardingStep } from "../../types";
import { getItem, setItem, removeItem } from "../../core/storage/storage";
import { STORAGE_KEYS } from "../../core/storage/keys";
import { STEP_ORDER_V2 } from "./contracts";

const DEFAULT_PROGRESS: OnboardingProgress = {
  currentStep: "welcome",
  completed: false,
  whySet: false,
  firstPledgeTaken: false,
  reminderTimeSet: false,
  detoxTargetsSet: false,
  commitmentMade: false,
  paywallSeen: false,
  paywallResult: null,
};

/** Load current onboarding progress from storage. Returns default if none. */
export async function getOnboardingProgress(): Promise<OnboardingProgress> {
  const raw = await getItem<Record<string, unknown>>(
    STORAGE_KEYS.ONBOARDING_STATE,
    DEFAULT_PROGRESS as unknown as Record<string, unknown>,
  );

  // V1→V2 migration: detect v1 state (missing new fields)
  if (raw && !("detoxTargetsSet" in raw)) {
    const v1 = raw as { completed?: boolean; currentStep?: string; whySet?: boolean; firstPledgeTaken?: boolean; reminderTimeSet?: boolean };
    if (v1.completed) {
      // Completed v1 users: preserve completion, add defaults for new fields
      const migrated: OnboardingProgress = {
        currentStep: "complete",
        completed: true,
        whySet: v1.whySet ?? true,
        firstPledgeTaken: v1.firstPledgeTaken ?? true,
        reminderTimeSet: v1.reminderTimeSet ?? false,
        detoxTargetsSet: false,
        commitmentMade: false,
        paywallSeen: false,
        paywallResult: null,
      };
      await saveOnboardingProgress(migrated);
      return migrated;
    }
    // In-progress v1 users: restart with v2 onboarding
    await saveOnboardingProgress(DEFAULT_PROGRESS);
    return DEFAULT_PROGRESS;
  }

  return raw as unknown as OnboardingProgress;
}

/** Save full onboarding progress to storage. */
export async function saveOnboardingProgress(
  progress: OnboardingProgress,
): Promise<void> {
  await setItem(STORAGE_KEYS.ONBOARDING_STATE, progress);
}

/** Merge a partial update into current onboarding state. */
export async function savePartialOnboardingState(
  patch: Partial<OnboardingProgress>,
): Promise<void> {
  const current = await getOnboardingProgress();
  await saveOnboardingProgress({ ...current, ...patch });
}

/**
 * Advance to the specified step and auto-set completion flags
 * for steps that were passed.
 */
export async function advanceOnboardingStep(
  step: OnboardingStep,
): Promise<OnboardingProgress> {
  const current = await getOnboardingProgress();

  const updates: Partial<OnboardingProgress> = {
    currentStep: step,
  };

  // Mark flags for steps being left behind
  if (isStepPast("detox_targets", current.currentStep, step)) {
    updates.detoxTargetsSet = true;
  }
  if (isStepPast("why", current.currentStep, step)) {
    updates.whySet = true;
  }
  if (isStepPast("commitment", current.currentStep, step)) {
    updates.commitmentMade = true;
  }
  if (isStepPast("paywall", current.currentStep, step)) {
    updates.paywallSeen = true;
  }
  if (isStepPast("first_pledge", current.currentStep, step)) {
    updates.firstPledgeTaken = true;
  }
  if (isStepPast("reminder_time", current.currentStep, step)) {
    updates.reminderTimeSet = true;
  }
  if (step === "complete") {
    updates.completed = true;
  }

  const next: OnboardingProgress = { ...current, ...updates };
  await saveOnboardingProgress(next);
  return next;
}

/** Reset onboarding to initial state (debug-safe). */
export async function resetOnboardingState(): Promise<void> {
  await removeItem(STORAGE_KEYS.ONBOARDING_STATE);
}

// --- Internal helpers ---

const STEP_ORDER: readonly OnboardingStep[] = STEP_ORDER_V2;

function stepIndex(step: OnboardingStep): number {
  return STEP_ORDER.indexOf(step);
}

/**
 * Check whether a given step has been passed (was the previous step
 * or earlier, and we're now past it).
 */
function isStepPast(
  targetStep: OnboardingStep,
  previousCurrent: OnboardingStep,
  newCurrent: OnboardingStep,
): boolean {
  const targetIdx = stepIndex(targetStep);
  const prevIdx = stepIndex(previousCurrent);
  const newIdx = stepIndex(newCurrent);
  // The step is "past" if we were at or before it and now we're after it
  return prevIdx <= targetIdx && newIdx > targetIdx;
}
