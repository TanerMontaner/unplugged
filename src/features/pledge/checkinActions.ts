/**
 * Check-in action layer — orchestrates evening check-in with timing rules,
 * streak machine, and persistence.
 *
 * UI calls this, never the streak machine or checkinRules directly.
 * Returns structured result codes for the UI to handle.
 */
import type {
  StreakState,
  DailyStatus,
  DailyCheckinRecord,
  NotificationPreferences,
  TriggerCategory,
} from "../../types";
import type { StreakActionContext, CheckinEligibility } from "./contracts";
import { createInitialStreak, submitCheckin } from "./streakMachine";
import { getCheckinEligibility } from "./checkinRules";
import { getItem, setItem } from "../../core/storage/storage";
import { STORAGE_KEYS } from "../../core/storage/keys";

/** Default evening reminder time when user hasn't set a preference. */
const DEFAULT_EVENING_REMINDER_TIME = "20:00";

type CheckinActionContext = {
  answer: "yes" | "no";
  triggers?: TriggerCategory[];
  reflectionNote?: string;
  currentLocalDate: string;
  currentISO: string;
  now: Date;
  /** Override for retro check-in targeting a specific date. */
  targetDateKey?: string;
};

type CheckinActionResult = {
  outcome: "success" | "blocked";
  reasonCode?: string;
  updatedState?: {
    streakCount: number;
    bestStreak: number;
    todayStatus: DailyStatus;
  };
  milestoneReached?: number;
};

type EligibilityContext = {
  currentLocalDate: string;
  now: Date;
  currentLocalHour?: number;
};

/**
 * Submit an evening check-in. Orchestrates:
 * 1. Load state + notification prefs
 * 2. Evaluate timing eligibility via checkinRules
 * 3. Apply streak transition via streakMachine
 * 4. Persist updated streak + daily record
 * 5. Return structured result
 */
export async function submitCheckinAction(
  context: CheckinActionContext,
): Promise<CheckinActionResult> {
  const state = await getItem<StreakState>(
    STORAGE_KEYS.STREAK_STATE,
    createInitialStreak(),
  );

  // Check if already checked in today
  if (
    state.todayStatus === "checked_yes" ||
    state.todayStatus === "checked_no"
  ) {
    return { outcome: "blocked", reasonCode: "already_checked_in" };
  }

  // Check if pledged
  if (state.todayStatus === "unpledged") {
    return { outcome: "blocked", reasonCode: "not_pledged" };
  }

  // Evaluate timing eligibility
  const prefs = await getItem<NotificationPreferences | null>(
    STORAGE_KEYS.NOTIFICATION_PREFS,
    null,
  );
  const reminderTime =
    prefs?.eveningReminderTime ?? DEFAULT_EVENING_REMINDER_TIME;
  const pledgeDate =
    context.targetDateKey ?? state.lastPledgeLocalDate ?? context.currentLocalDate;

  const eligibility = getCheckinEligibility({
    reminderTime,
    pledgeDate,
    currentLocalDate: context.currentLocalDate,
    now: context.now,
    currentLocalHour: context.now.getHours(),
  });

  if (!eligibility.allowed) {
    return { outcome: "blocked", reasonCode: eligibility.reason };
  }

  // Apply streak transition
  const streakContext: StreakActionContext = {
    currentLocalDate: context.currentLocalDate,
    currentISO: context.currentISO,
  };
  const result = submitCheckin(state, streakContext, context.answer);

  if (result.resultCode !== "ok") {
    return { outcome: "blocked", reasonCode: result.resultCode };
  }

  // Persist streak state
  await setItem(STORAGE_KEYS.STREAK_STATE, result.nextState);

  // Update daily record
  const records = await getItem<DailyCheckinRecord[]>(
    STORAGE_KEYS.CHECKIN_HISTORY,
    [],
  );
  const targetDate = context.targetDateKey ?? context.currentLocalDate;
  const recordIndex = records.findIndex(
    (r) => r.localDateKey === targetDate,
  );

  if (recordIndex >= 0) {
    records[recordIndex] = {
      ...records[recordIndex],
      checkinStatus: context.answer === "yes" ? "checked_yes" : "checked_no",
      checkinAtISO: context.currentISO,
      triggerCategory: context.triggers?.[0],
      reflectionNote: context.reflectionNote,
      streakAfterCheckin: result.nextState.streakCount,
    };
  } else {
    records.unshift({
      localDateKey: targetDate,
      pledgeText: "",
      checkinStatus: context.answer === "yes" ? "checked_yes" : "checked_no",
      checkinAtISO: context.currentISO,
      triggerCategory: context.triggers?.[0],
      reflectionNote: context.reflectionNote,
      streakAfterCheckin: result.nextState.streakCount,
    });
  }

  await setItem(STORAGE_KEYS.CHECKIN_HISTORY, records.slice(0, 90));

  return {
    outcome: "success",
    updatedState: {
      streakCount: result.nextState.streakCount,
      bestStreak: result.nextState.bestStreak,
      todayStatus: result.nextState.todayStatus,
    },
    milestoneReached: result.meta?.milestoneReached,
  };
}

/**
 * Check if the user is eligible to check in right now.
 * Used by the UI to show/hide check-in CTA without attempting submission.
 */
export async function getCheckinEligibilityForToday(
  context: EligibilityContext,
): Promise<CheckinEligibility> {
  const state = await getItem<StreakState>(
    STORAGE_KEYS.STREAK_STATE,
    createInitialStreak(),
  );

  if (state.todayStatus === "unpledged") {
    return { allowed: false, reason: "not_pledged" };
  }

  if (
    state.todayStatus === "checked_yes" ||
    state.todayStatus === "checked_no"
  ) {
    return { allowed: false, reason: "already_checked_in" };
  }

  const prefs = await getItem<NotificationPreferences | null>(
    STORAGE_KEYS.NOTIFICATION_PREFS,
    null,
  );
  const reminderTime =
    prefs?.eveningReminderTime ?? DEFAULT_EVENING_REMINDER_TIME;

  return getCheckinEligibility({
    reminderTime,
    pledgeDate: state.lastPledgeLocalDate ?? context.currentLocalDate,
    currentLocalDate: context.currentLocalDate,
    now: context.now,
    currentLocalHour: context.currentLocalHour ?? context.now.getHours(),
  });
}
