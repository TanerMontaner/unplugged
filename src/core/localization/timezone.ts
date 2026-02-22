/**
 * Timezone utilities using expo-localization.
 */
import { getCalendars } from "expo-localization";

/**
 * Get the current device timezone.
 * Falls back to "UTC" if unavailable.
 */
export function getCurrentTimezone(): string {
  try {
    const calendars = getCalendars();
    const timezone = calendars[0]?.timeZone;
    return timezone ?? "UTC";
  } catch {
    return "UTC";
  }
}

/**
 * Refresh and return the current timezone.
 * Call this on app foreground to detect timezone changes (e.g., user traveled).
 */
export function refreshTimezone(): string {
  return getCurrentTimezone();
}
