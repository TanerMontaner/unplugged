/**
 * Retro check-in prompt — eligibility logic for the next-morning banner.
 *
 * Determines if the user should be prompted to retroactively check in
 * for yesterday's pledge. Reuses checkinRules for timing (no duplication).
 *
 * Pure functions only. No storage, no UI.
 */
import type { StreakState } from "../../types";
import { isRetroCheckinEligible, RETRO_CHECKIN_CUTOFF_LOCAL_HOUR } from "./checkinRules";
import { daysBetween } from "../../utils/date";

/** Priority for prompt arbitration: retro > progressive. */
export const RETRO_PROMPT_PRIORITY = 100;

type RetroPromptContext = {
  state: StreakState;
  currentLocalDate: string;
  currentLocalHour: number;
};

type RetroPromptResult = {
  show: boolean;
  reasonCode: string;
  targetDateKey: string | null;
  priority: number;
};

/**
 * Determine if a retro check-in prompt should be shown.
 *
 * Eligible when:
 * 1. Yesterday had a pledge (lastPledgeLocalDate is exactly 1 day before today)
 * 2. Yesterday was NOT checked in (lastCheckinLocalDate !== lastPledgeLocalDate)
 * 3. Current time is at or before retro cutoff (noon)
 * 4. Today doesn't already have an active pledge (todayStatus is unpledged)
 */
export function getRetroCheckinPromptEligibility(
  context: RetroPromptContext,
): RetroPromptResult {
  const { state, currentLocalDate, currentLocalHour } = context;

  const baseResult = {
    targetDateKey: null as string | null,
    priority: RETRO_PROMPT_PRIORITY,
  };

  // No pledge has ever been taken
  if (!state.lastPledgeLocalDate) {
    return { ...baseResult, show: false, reasonCode: "no_pledge" };
  }

  // Today already has an active pledge — no retro needed
  if (state.lastPledgeLocalDate === currentLocalDate) {
    return { ...baseResult, show: false, reasonCode: "today_already_pledged" };
  }

  // Check if last pledge was exactly yesterday
  const gap = daysBetween(state.lastPledgeLocalDate, currentLocalDate);
  if (gap !== 1) {
    return { ...baseResult, show: false, reasonCode: "not_yesterday" };
  }

  // Yesterday was already checked in
  if (state.lastCheckinLocalDate === state.lastPledgeLocalDate) {
    return { ...baseResult, show: false, reasonCode: "yesterday_checked_in" };
  }

  // Check retro timing (reuses checkinRules — no duplication)
  const eligible = isRetroCheckinEligible(
    state.lastPledgeLocalDate,
    currentLocalDate,
    currentLocalHour,
  );

  if (!eligible) {
    return { ...baseResult, show: false, reasonCode: "retro_expired" };
  }

  return {
    show: true,
    reasonCode: "eligible",
    targetDateKey: state.lastPledgeLocalDate,
    priority: RETRO_PROMPT_PRIORITY,
  };
}
