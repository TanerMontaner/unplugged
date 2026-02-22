/**
 * Pledge action layer — orchestrates pledge-taking with persistence.
 *
 * UI calls this, never the streak machine or storage directly.
 * Returns structured result codes for the UI to handle.
 */
import type { StreakState, DailyStatus, DailyCheckinRecord } from "../../types";
import type { StreakActionContext } from "./contracts";
import { createInitialStreak, takePledge, advanceDay, applyMissedDayTransition } from "./streakMachine";
import { selectDailyPledge } from "./pledgeEngine";
import { getItem, setItem } from "../../core/storage/storage";
import { STORAGE_KEYS } from "../../core/storage/keys";

type PledgeActionResult = {
  outcome: "pledge_taken" | "already_pledged";
  pledgeText: string | null;
  streakCount: number;
  todayStatus: DailyStatus;
};

type PledgeViewModel = {
  todayStatus: DailyStatus;
  streakCount: number;
  bestStreak: number;
  pledgeText: string | null;
};

/**
 * Take today's pledge. Orchestrates:
 * 1. Load state from storage (bootstrap if missing)
 * 2. Apply missed-day transition if needed
 * 3. Advance day if status is stale
 * 4. Call streak machine takePledge
 * 5. Select a pledge message
 * 6. Persist updated state + daily record
 */
export async function takePledgeAction(
  context: StreakActionContext,
): Promise<PledgeActionResult> {
  let state = await getItem<StreakState>(
    STORAGE_KEYS.STREAK_STATE,
    createInitialStreak(),
  );

  // Apply missed-day transition (resets streak if 2+ day gap)
  const missedResult = applyMissedDayTransition(state, context);
  state = missedResult.nextState;

  // Advance day if we're on a new day and haven't pledged yet
  if (
    state.lastPledgeLocalDate &&
    state.lastPledgeLocalDate !== context.currentLocalDate &&
    state.todayStatus !== "unpledged"
  ) {
    state = advanceDay(state, context);
  }

  // Take the pledge
  const result = takePledge(state, context);

  if (result.resultCode === "already_pledged") {
    // Load existing pledge text from daily record
    const records = await getItem<DailyCheckinRecord[]>(
      STORAGE_KEYS.CHECKIN_HISTORY,
      [],
    );
    const todayRecord = records.find(
      (r) => r.localDateKey === context.currentLocalDate,
    );

    return {
      outcome: "already_pledged",
      pledgeText: todayRecord?.pledgeText ?? null,
      streakCount: state.streakCount,
      todayStatus: state.todayStatus,
    };
  }

  // Select a pledge message
  const recentRecords = await getItem<DailyCheckinRecord[]>(
    STORAGE_KEYS.CHECKIN_HISTORY,
    [],
  );
  const recentPledgeTexts = recentRecords
    .slice(0, 5)
    .map((r) => r.pledgeText);
  const pledge = selectDailyPledge({ recentHistory: recentPledgeTexts });

  // Persist streak state
  await setItem(STORAGE_KEYS.STREAK_STATE, result.nextState);

  // Persist daily record
  const newRecord: DailyCheckinRecord = {
    localDateKey: context.currentLocalDate,
    pledgeText: pledge.text,
    pledgedAtISO: context.currentISO,
    checkinStatus: "pending",
  };
  const updatedRecords = [newRecord, ...recentRecords].slice(0, 90);
  await setItem(STORAGE_KEYS.CHECKIN_HISTORY, updatedRecords);

  return {
    outcome: "pledge_taken",
    pledgeText: pledge.text,
    streakCount: result.nextState.streakCount,
    todayStatus: result.nextState.todayStatus,
  };
}

/**
 * Get the current pledge view model for today.
 * Used by the home screen to render current state without taking action.
 */
export async function getTodayPledgeViewModel(
  currentLocalDate: string,
): Promise<PledgeViewModel> {
  const state = await getItem<StreakState>(
    STORAGE_KEYS.STREAK_STATE,
    createInitialStreak(),
  );

  const records = await getItem<DailyCheckinRecord[]>(
    STORAGE_KEYS.CHECKIN_HISTORY,
    [],
  );
  const todayRecord = records.find(
    (r) => r.localDateKey === currentLocalDate,
  );

  return {
    todayStatus: state.todayStatus,
    streakCount: state.streakCount,
    bestStreak: state.bestStreak,
    pledgeText: todayRecord?.pledgeText ?? null,
  };
}
