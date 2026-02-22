/**
 * Progressive setup engine — evaluates rulebook to select one prompt.
 *
 * Pure functions. No storage, no UI, no Date.now().
 * The engine guarantees: at most one prompt per evaluation.
 *
 * Key behaviors:
 * - No prompt on day 0 (user just onboarded)
 * - No prompt after a missed check-in ("Not really" cool-off)
 * - Dismissed prompts are skipped
 * - Snoozed prompts are skipped until snooze expires
 * - Accepted prompts whose condition is now satisfied are skipped
 * - Higher priority (lower number) wins
 */
import type {
  ProgressiveSetupPrompt,
  ProgressiveEngineContext,
  ProgressiveEngineResult,
  ProgressiveSetupState,
} from "./contracts";
import { RULEBOOK } from "./rulebook";
import type { PromptRule } from "./rulebook";

/** Minimum days before any progressive prompt appears. */
const MIN_DAYS_BEFORE_FIRST_PROMPT = 1;

/**
 * Evaluate the rulebook and return at most one prompt.
 */
export function evaluateNextProgressivePrompt(
  context: ProgressiveEngineContext,
): ProgressiveEngineResult {
  const { input, state, nowISO } = context;

  // Day 0 — user just onboarded, no prompts yet
  if (input.daysSinceInstall < MIN_DAYS_BEFORE_FIRST_PROMPT) {
    return { prompt: null, reason: "too_early" };
  }

  // Post-miss suppression: don't nag after a "Not really" check-in
  if (input.lastCheckinResult === "no") {
    return { prompt: null, reason: "post_miss_suppression" };
  }

  // Evaluate rules in priority order (RULEBOOK is already sorted)
  for (const rule of RULEBOOK) {
    if (shouldSkipRule(rule, input, state, nowISO)) continue;

    // Rule matches — return this prompt
    const prompt: ProgressiveSetupPrompt = {
      id: rule.id,
      type: rule.type,
      priority: rule.priority,
      title: rule.title,
      body: rule.body,
      ctaLabel: rule.ctaLabel,
      premiumRelated: rule.premiumRelated,
      snoozable: rule.snoozable,
      dismissible: rule.dismissible,
    };

    return { prompt, reason: "matched" };
  }

  return { prompt: null, reason: "no_eligible_rules" };
}

function shouldSkipRule(
  rule: PromptRule,
  input: ProgressiveEngineContext["input"],
  state: ProgressiveSetupState,
  nowISO: string,
): boolean {
  // Check minimum days since install
  if (input.daysSinceInstall < rule.minDaysSinceInstall) return true;

  // Check minimum streak
  if (input.streakCount < rule.minStreak) return true;

  // Check condition function (is the prompt still relevant?)
  if (!rule.condition(input)) return true;

  // Check prompt state
  const promptState = state.promptStates[rule.id];
  if (promptState) {
    // Dismissed — skip permanently
    if (promptState.dismissed) return true;

    // Accepted — skip (the condition function should have returned false if setup was done,
    // but if it's accepted AND condition still returns true, that means the user accepted
    // but hasn't completed the action yet; we still skip to avoid nagging)
    if (promptState.acceptedAtISO) return true;

    // Snoozed — skip until snooze expires
    if (promptState.snoozedUntilISO && promptState.snoozedUntilISO > nowISO) return true;
  }

  return false;
}

/**
 * Create a snooze state update for a prompt.
 * Default snooze: 3 days.
 */
export function snoozeProgressivePrompt(
  state: ProgressiveSetupState,
  promptId: string,
  untilISO: string,
): ProgressiveSetupState {
  const existing = state.promptStates[promptId] ?? {
    dismissed: false,
    shownCount: 0,
  };

  return {
    ...state,
    promptStates: {
      ...state.promptStates,
      [promptId]: {
        ...existing,
        snoozedUntilISO: untilISO,
        shownCount: existing.shownCount + 1,
      },
    },
  };
}

/**
 * Create a dismiss state update for a prompt.
 */
export function dismissProgressivePrompt(
  state: ProgressiveSetupState,
  promptId: string,
): ProgressiveSetupState {
  const existing = state.promptStates[promptId] ?? {
    dismissed: false,
    shownCount: 0,
  };

  return {
    ...state,
    promptStates: {
      ...state.promptStates,
      [promptId]: {
        ...existing,
        dismissed: true,
        shownCount: existing.shownCount + 1,
      },
    },
  };
}

/**
 * Create an accept state update for a prompt.
 */
export function acceptProgressivePrompt(
  state: ProgressiveSetupState,
  promptId: string,
  nowISO: string,
): ProgressiveSetupState {
  const existing = state.promptStates[promptId] ?? {
    dismissed: false,
    shownCount: 0,
  };

  return {
    ...state,
    lastPromptShownAtISO: nowISO,
    promptStates: {
      ...state.promptStates,
      [promptId]: {
        ...existing,
        acceptedAtISO: nowISO,
        shownCount: existing.shownCount + 1,
      },
    },
  };
}

/**
 * Record that a prompt was shown (increment shown count).
 */
export function recordPromptShown(
  state: ProgressiveSetupState,
  promptId: string,
  nowISO: string,
): ProgressiveSetupState {
  const existing = state.promptStates[promptId] ?? {
    dismissed: false,
    shownCount: 0,
  };

  return {
    ...state,
    lastPromptShownAtISO: nowISO,
    promptStates: {
      ...state.promptStates,
      [promptId]: {
        ...existing,
        shownCount: existing.shownCount + 1,
      },
    },
  };
}
