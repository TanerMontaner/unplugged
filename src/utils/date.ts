/**
 * Local date utilities.
 * All date comparisons use local date keys (YYYY-MM-DD) to be timezone-safe.
 * No business logic here — just date math inputs.
 */

/**
 * Get the local date key (YYYY-MM-DD) for a given date in a given timezone.
 * If no timezone is provided, uses the system default.
 */
export function getLocalDateKey(date: Date, timezone?: string): string {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: timezone,
  };

  // Use Intl to get locale-aware date parts
  const parts = new Intl.DateTimeFormat("en-CA", options).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value ?? "0000";
  const month = parts.find((p) => p.type === "month")?.value ?? "00";
  const day = parts.find((p) => p.type === "day")?.value ?? "00";

  return `${year}-${month}-${day}`;
}

/**
 * Get the local date key for "now".
 */
export function getTodayLocalDateKey(timezone?: string): string {
  return getLocalDateKey(new Date(), timezone);
}

/**
 * Parse a local date key back to a Date (midnight in local timezone).
 * Returns null if the key is invalid.
 */
export function parseLocalDateKey(key: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;

  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10) - 1;
  const day = parseInt(match[3], 10);

  const date = new Date(year, month, day);

  // Verify the date is valid (e.g., not Feb 30)
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return null;
  }

  return date;
}

/**
 * Check if two dates fall on the same local date.
 */
export function isSameLocalDate(a: Date, b: Date, timezone?: string): boolean {
  return getLocalDateKey(a, timezone) === getLocalDateKey(b, timezone);
}

/**
 * Get the number of days between two local date keys.
 * Returns positive if b is after a, negative if before.
 */
export function daysBetween(aKey: string, bKey: string): number | null {
  const aDate = parseLocalDateKey(aKey);
  const bDate = parseLocalDateKey(bKey);
  if (!aDate || !bDate) return null;

  const msPerDay = 86400000;
  return Math.round((bDate.getTime() - aDate.getTime()) / msPerDay);
}

/**
 * Get yesterday's local date key.
 */
export function getYesterdayLocalDateKey(timezone?: string): string {
  const now = new Date();
  const yesterday = new Date(now.getTime() - 86400000);
  return getLocalDateKey(yesterday, timezone);
}

/**
 * Format a local date key for display (e.g., "Feb 22, 2026").
 */
export function formatDateKeyForDisplay(key: string): string {
  const date = parseLocalDateKey(key);
  if (!date) return key;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
