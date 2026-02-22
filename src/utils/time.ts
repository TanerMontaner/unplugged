/**
 * Time utilities for check-in window math.
 * Pure helpers — no business logic decisions.
 */

/**
 * Parse a time string (HH:mm) into hours and minutes.
 * Returns null if invalid.
 */
export function parseTimeString(time: string): { hours: number; minutes: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match) return null;

  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);

  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;

  return { hours, minutes };
}

/**
 * Create a Date for a specific time on a given local date.
 */
export function createDateAtTime(
  localDateKey: string,
  timeString: string,
): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(localDateKey);
  if (!match) return null;

  const time = parseTimeString(timeString);
  if (!time) return null;

  return new Date(
    parseInt(match[1], 10),
    parseInt(match[2], 10) - 1,
    parseInt(match[3], 10),
    time.hours,
    time.minutes,
  );
}

/**
 * Add minutes to a Date and return a new Date.
 */
export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60000);
}

/**
 * Get minutes elapsed since a given Date.
 * Returns negative if the date is in the future.
 */
export function minutesSince(date: Date, now?: Date): number {
  const currentTime = now ?? new Date();
  return (currentTime.getTime() - date.getTime()) / 60000;
}

/**
 * Format minutes as human-readable duration.
 * e.g., 90 → "1h 30m", 25 → "25m"
 */
export function formatMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/**
 * Get current ISO string.
 */
export function nowISO(): string {
  return new Date().toISOString();
}
