/**
 * Check-in timing rules — grace windows, retro eligibility, window checks.
 *
 * Pure functions only. No storage, no UI, no Date.now().
 * Separated from streak machine: this module decides WHEN check-in is allowed,
 * the streak machine decides WHAT HAPPENS when you check in.
 */
import type { CheckinEligibility } from "./contracts";
import { parseTimeString, addMinutes, createDateAtTime } from "../../utils/time";
import { daysBetween } from "../../utils/date";

/** Grace window duration in minutes after reminder time. */
export const GRACE_WINDOW_MINUTES = 120;

/** Hour (0-23) by which retro check-in must happen the next day. */
export const RETRO_CHECKIN_CUTOFF_LOCAL_HOUR = 12;

/**
 * Is the current time at or after the reminder time (same day)?
 */
export function isWithinCheckinWindow(
  reminderTime: string,
  now: Date,
): boolean {
  const parsed = parseTimeString(reminderTime);
  if (!parsed) return false;

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const reminderMinutes = parsed.hours * 60 + parsed.minutes;

  return nowMinutes >= reminderMinutes;
}

/**
 * Get the grace window end time for a given reminder time on a given date.
 */
export function getGraceWindowEnd(
  reminderTime: string,
  localDateKey: string,
): Date | null {
  const reminderDate = createDateAtTime(localDateKey, reminderTime);
  if (!reminderDate) return null;
  return addMinutes(reminderDate, GRACE_WINDOW_MINUTES);
}

/**
 * Is the current time within the grace window (at or before graceEnd)?
 */
export function isWithinGraceWindow(graceEnd: Date, now: Date): boolean {
  return now.getTime() <= graceEnd.getTime();
}

/**
 * Is a retro check-in eligible?
 * Only if the pledge date was exactly yesterday AND current hour is at or before cutoff.
 */
export function isRetroCheckinEligible(
  pledgeDate: string,
  currentLocalDate: string,
  currentLocalHour: number,
): boolean {
  const gap = daysBetween(pledgeDate, currentLocalDate);
  if (gap !== 1) return false;
  return currentLocalHour <= RETRO_CHECKIN_CUTOFF_LOCAL_HOUR;
}

/**
 * Comprehensive check-in eligibility — the single function UI should call.
 */
export function getCheckinEligibility(params: {
  reminderTime: string;
  pledgeDate: string;
  currentLocalDate: string;
  now: Date;
  currentLocalHour?: number;
}): CheckinEligibility {
  const { reminderTime, pledgeDate, currentLocalDate, now } = params;
  const currentLocalHour = params.currentLocalHour ?? now.getHours();

  const gap = daysBetween(pledgeDate, currentLocalDate);

  // Too old — more than 1 day gap
  if (gap !== null && gap > 1) {
    return { allowed: false, reason: "wrong_day" };
  }

  // Same day as pledge
  if (gap === 0) {
    if (isWithinCheckinWindow(reminderTime, now)) {
      return { allowed: true, reason: "within_window" };
    }
    return { allowed: false, reason: "before_window" };
  }

  // Next day (gap === 1) — could be grace or retro
  if (gap === 1) {
    // Check grace window first (carries over from previous day)
    const graceEnd = getGraceWindowEnd(reminderTime, pledgeDate);
    if (graceEnd && isWithinGraceWindow(graceEnd, now)) {
      return { allowed: true, reason: "within_grace" };
    }

    // Check retro eligibility
    if (isRetroCheckinEligible(pledgeDate, currentLocalDate, currentLocalHour)) {
      return { allowed: true, reason: "retro_allowed" };
    }

    return { allowed: false, reason: "retro_expired" };
  }

  return { allowed: false, reason: "wrong_day" };
}
