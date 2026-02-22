/**
 * Insight copy keys — maps data findings to display keys.
 * UI layer resolves these to actual copy strings.
 * No hardcoded user-facing text here.
 */
import type { InsightsSnapshot } from "./contracts";

const WEEKDAY_NAMES = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

/** Derive copy keys from an insights snapshot. */
export function deriveCopyKeys(snapshot: InsightsSnapshot): string[] {
  const keys: string[] = [];

  // Checkin consistency
  if (snapshot.checkinSuccess.status === "ok") {
    if (snapshot.checkinSuccess.successRate >= 80) {
      keys.push("checkins_consistency_high");
    } else if (snapshot.checkinSuccess.successRate >= 50) {
      keys.push("checkins_consistency_rising");
    } else {
      keys.push("checkins_consistency_building");
    }
  }

  // Best day
  if (
    snapshot.weeklyPattern.status === "ok" &&
    snapshot.weeklyPattern.bestDay !== undefined
  ) {
    keys.push(`best_day_of_week_${WEEKDAY_NAMES[snapshot.weeklyPattern.bestDay]}`);
  }

  // Top trigger
  if (
    snapshot.triggerBreakdown.status === "ok" &&
    snapshot.triggerBreakdown.triggers &&
    snapshot.triggerBreakdown.triggers.length > 0
  ) {
    const top = snapshot.triggerBreakdown.triggers[0];
    keys.push(`common_trigger_${top.category}`);
  }

  // Focus sessions
  if (snapshot.focusCompletion.status === "ok") {
    if ((snapshot.focusCompletion.completionRate ?? 0) >= 70) {
      keys.push("focus_sessions_strong");
    } else {
      keys.push("focus_sessions_improving");
    }
  }

  return keys;
}
