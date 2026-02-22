/**
 * Insights aggregation engine — pure functions.
 * Turns local check-in history into meaningful insights.
 * No storage, no UI, no network. Privacy-safe (local data only).
 */
import type {
  CheckinSuccessResult,
  TriggerBreakdownResult,
  WeeklyPatternResult,
  FocusCompletionResult,
  InsightsSnapshot,
  InsightsInput,
} from "./contracts";
import { filterRecordsByRange, groupByWeekday, safePercentage } from "./segments";
import { deriveCopyKeys } from "./insightCopyKeys";

const MIN_RECORDS_FOR_INSIGHTS = 3;

/** Aggregate check-in success rate. */
export function aggregateCheckinSuccessRate(
  records: { checkinStatus: string }[],
): CheckinSuccessResult {
  if (records.length < MIN_RECORDS_FOR_INSIGHTS) {
    return {
      status: "insufficient_data",
      successRate: 0,
      totalCheckins: records.length,
      successCount: 0,
    };
  }

  const successCount = records.filter(
    (r) => r.checkinStatus === "checked_yes",
  ).length;

  return {
    status: "ok",
    successRate: safePercentage(successCount, records.length),
    totalCheckins: records.length,
    successCount,
  };
}

/** Aggregate trigger category breakdown from missed check-ins. */
export function aggregateTriggerBreakdown(
  records: { checkinStatus: string; triggerCategory?: string }[],
): TriggerBreakdownResult {
  const missed = records.filter(
    (r) => r.checkinStatus === "checked_no" && r.triggerCategory,
  );

  if (missed.length === 0) {
    return { status: "insufficient_data" };
  }

  const counts: Record<string, number> = {};
  for (const r of missed) {
    const cat = r.triggerCategory!;
    counts[cat] = (counts[cat] ?? 0) + 1;
  }

  const triggers = Object.entries(counts)
    .map(([category, count]) => ({
      category,
      count,
      percentage: safePercentage(count, missed.length),
    }))
    .sort((a, b) => b.count - a.count);

  return { status: "ok", triggers };
}

/** Aggregate weekly pattern — find best/worst day by success rate. */
export function aggregateWeeklyPattern(
  records: { localDateKey: string; checkinStatus: string }[],
): WeeklyPatternResult {
  if (records.length < MIN_RECORDS_FOR_INSIGHTS) {
    return { status: "insufficient_data" };
  }

  const grouped = groupByWeekday(records);
  const daySuccessRates: number[] = [];

  for (let i = 0; i < 7; i++) {
    const dayRecords = grouped[i];
    if (dayRecords.length === 0) {
      daySuccessRates.push(0);
    } else {
      const successes = dayRecords.filter(
        (r) => r.checkinStatus === "checked_yes",
      ).length;
      daySuccessRates.push(safePercentage(successes, dayRecords.length));
    }
  }

  // Find best/worst among days that have data
  let bestDay = 0;
  let worstDay = 0;
  let bestRate = -1;
  let worstRate = 101;

  for (let i = 0; i < 7; i++) {
    if (grouped[i].length === 0) continue;
    if (daySuccessRates[i] > bestRate) {
      bestRate = daySuccessRates[i];
      bestDay = i;
    }
    if (daySuccessRates[i] < worstRate) {
      worstRate = daySuccessRates[i];
      worstDay = i;
    }
  }

  return {
    status: "ok",
    bestDay,
    worstDay,
    daySuccessRates,
  };
}

/** Aggregate focus session completion rate. */
export function aggregateFocusCompletionRate(
  sessions: { status: string }[],
): FocusCompletionResult {
  if (sessions.length === 0) {
    return { status: "insufficient_data" };
  }

  const completed = sessions.filter((s) => s.status === "completed").length;

  return {
    status: "ok",
    completionRate: safePercentage(completed, sessions.length),
    totalSessions: sessions.length,
    completedSessions: completed,
  };
}

/** Build a full insights snapshot from input data. */
export function buildInsightsSnapshot(
  input: InsightsInput,
): InsightsSnapshot {
  const filtered = filterRecordsByRange(
    input.checkins,
    input.range,
    input.referenceDate,
  );

  const checkinSuccess = aggregateCheckinSuccessRate(filtered);
  const triggerBreakdown = aggregateTriggerBreakdown(filtered);
  const weeklyPattern = aggregateWeeklyPattern(filtered);
  const focusCompletion = aggregateFocusCompletionRate(input.focusSessions);

  const snapshot: InsightsSnapshot = {
    version: 1,
    range: input.range,
    generatedAtISO: new Date().toISOString(),
    checkinSuccess,
    triggerBreakdown,
    weeklyPattern,
    focusCompletion,
    copyKeys: [],
  };

  snapshot.copyKeys = deriveCopyKeys(snapshot);

  return snapshot;
}
