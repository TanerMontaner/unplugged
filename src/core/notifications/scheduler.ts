/**
 * Local notification scheduler for morning and evening reminders.
 *
 * Idempotent: re-running with same preferences does not create duplicates.
 * Stores scheduled notification IDs in AsyncStorage for reliable cancel/reschedule.
 * NEVER requests permission — caller must check permission first.
 */
import * as Notifications from "expo-notifications";
import { getItem, setItem, removeItem } from "../storage/storage";
import { STORAGE_KEYS } from "../storage/keys";
import { canScheduleNotifications } from "./permissions";
import { getNotificationPermissionStatus } from "./permissions";
import { getMorningReminderCopy, getEveningReminderCopy } from "./copy";
import type {
  ReminderPreferences,
  ScheduledReminderMeta,
  NotificationPermissionStatus,
} from "./contracts";

const EMPTY_META: ScheduledReminderMeta = {
  morningNotificationId: undefined,
  eveningNotificationId: undefined,
  scheduledAt: "",
  preferences: {
    morningTime: "08:00",
    eveningTime: "20:00",
    morningEnabled: false,
    eveningEnabled: false,
  },
};

/**
 * Parse HH:mm string into hour and minute numbers.
 */
function parseTime(time: string): { hour: number; minute: number } {
  const [h, m] = time.split(":").map(Number);
  return { hour: h, minute: m };
}

/**
 * Check if preferences match what's already scheduled (for idempotency).
 */
function preferencesMatch(
  a: ReminderPreferences,
  b: ReminderPreferences,
): boolean {
  return (
    a.morningTime === b.morningTime &&
    a.eveningTime === b.eveningTime &&
    a.morningEnabled === b.morningEnabled &&
    a.eveningEnabled === b.eveningEnabled &&
    (a.whyShort ?? "") === (b.whyShort ?? "")
  );
}

/**
 * Get stored metadata about currently scheduled reminders.
 */
export async function getScheduledReminderMetadata(): Promise<ScheduledReminderMeta> {
  return getItem(STORAGE_KEYS.NOTIFICATION_IDS, EMPTY_META);
}

/**
 * Schedule daily reminders based on preferences.
 * Idempotent: if preferences haven't changed, this is a no-op.
 * Returns true if notifications were actually scheduled/updated.
 *
 * Analytics hook: reminders_scheduled (caller should track)
 */
export async function scheduleDailyReminders(
  preferences: ReminderPreferences,
  permissionStatus?: NotificationPermissionStatus,
): Promise<boolean> {
  // Check permission — never schedule without it
  const status = permissionStatus ?? (await getNotificationPermissionStatus());
  if (!canScheduleNotifications(status)) {
    return false;
  }

  // Idempotency check
  const existing = await getScheduledReminderMetadata();
  if (existing.scheduledAt && preferencesMatch(existing.preferences, preferences)) {
    return false; // Already scheduled with same preferences
  }

  // Cancel any existing notifications before scheduling new ones
  await cancelExistingNotifications(existing);

  const meta: ScheduledReminderMeta = {
    morningNotificationId: undefined,
    eveningNotificationId: undefined,
    scheduledAt: new Date().toISOString(),
    preferences,
  };

  // Schedule morning reminder
  if (preferences.morningEnabled) {
    const { hour, minute } = parseTime(preferences.morningTime);
    const copy = getMorningReminderCopy(preferences.whyShort);
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.body,
        data: { type: "morning_reminder" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
    meta.morningNotificationId = id;
  }

  // Schedule evening reminder
  if (preferences.eveningEnabled) {
    const { hour, minute } = parseTime(preferences.eveningTime);
    const copy = getEveningReminderCopy(preferences.whyShort);
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.body,
        data: { type: "evening_reminder" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
    meta.eveningNotificationId = id;
  }

  await setItem(STORAGE_KEYS.NOTIFICATION_IDS, meta);
  return true;
}

/**
 * Reschedule reminders with new preferences.
 * Cancels old notifications and schedules new ones.
 *
 * Analytics hook: reminders_rescheduled (caller should track)
 */
export async function rescheduleDailyReminders(
  preferences: ReminderPreferences,
  permissionStatus?: NotificationPermissionStatus,
): Promise<boolean> {
  // Cancel existing first
  await cancelDailyReminders();
  // Schedule with new preferences (skip idempotency check by clearing meta first)
  return scheduleDailyReminders(preferences, permissionStatus);
}

/**
 * Cancel all scheduled daily reminders.
 *
 * Analytics hook: reminders_disabled (caller should track)
 */
export async function cancelDailyReminders(): Promise<void> {
  const meta = await getScheduledReminderMetadata();
  await cancelExistingNotifications(meta);
  await removeItem(STORAGE_KEYS.NOTIFICATION_IDS);
}

/**
 * Cancel specific notifications from stored metadata.
 */
async function cancelExistingNotifications(
  meta: ScheduledReminderMeta,
): Promise<void> {
  try {
    if (meta.morningNotificationId) {
      await Notifications.cancelScheduledNotificationAsync(
        meta.morningNotificationId,
      );
    }
    if (meta.eveningNotificationId) {
      await Notifications.cancelScheduledNotificationAsync(
        meta.eveningNotificationId,
      );
    }
  } catch {
    // Silently handle — IDs may no longer exist
  }
}
