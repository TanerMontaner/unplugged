/**
 * Time range filtering and bucketing helpers for insights.
 * Pure functions — no storage, no UI.
 */
import type { InsightTimeRange } from "./contracts";

const RANGE_DAYS: Record<InsightTimeRange, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

/** Filter records to those within the time range ending at referenceDate. */
export function filterRecordsByRange<
  T extends { localDateKey: string },
>(
  records: T[],
  range: InsightTimeRange,
  referenceDate: string,
): T[] {
  const refMs = new Date(referenceDate).getTime();
  const cutoffMs = refMs - RANGE_DAYS[range] * 24 * 60 * 60 * 1000;

  return records.filter((r) => {
    const recordMs = new Date(r.localDateKey).getTime();
    return recordMs >= cutoffMs && recordMs <= refMs;
  });
}

/** Group records by day of week (0=Sunday ... 6=Saturday). */
export function groupByWeekday<T extends { localDateKey: string }>(
  records: T[],
): Record<number, T[]> {
  const groups: Record<number, T[]> = {};
  for (let i = 0; i < 7; i++) groups[i] = [];

  for (const record of records) {
    const day = new Date(record.localDateKey).getDay();
    groups[day].push(record);
  }

  return groups;
}

/** Group records by local date key. */
export function groupByLocalDate<T extends { localDateKey: string }>(
  records: T[],
): Record<string, T[]> {
  const groups: Record<string, T[]> = {};
  for (const record of records) {
    if (!groups[record.localDateKey]) groups[record.localDateKey] = [];
    groups[record.localDateKey].push(record);
  }
  return groups;
}

/** Compute a safe percentage (no NaN, capped at 100). */
export function safePercentage(count: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((count / total) * 100));
}
