/**
 * Settings action layer — mediates between UI and services.
 * Settings screen calls these functions, never services directly.
 * Returns structured results (never throws).
 */
import { getItem, setItem, clearAll } from "../../core/storage/storage";
import { STORAGE_KEYS } from "../../core/storage/keys";
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
} from "../../core/analytics/tracker";
import { clearQueue } from "../../core/analytics/queue";
import {
  rescheduleDailyReminders,
  cancelDailyReminders,
  getScheduledReminderMetadata,
} from "../../core/notifications/scheduler";
import {
  getNotificationPermissionStatus,
  canScheduleNotifications,
} from "../../core/notifications/permissions";
import { submitFeedback, type FeedbackResult } from "../../core/settings/feedback";
import { getSupabaseConfig } from "../../core/supabase/client";
import type { UserProfileLocal, NotificationPreferences } from "../../types";
import type { ReminderPreferences } from "../../core/notifications/contracts";

// --- View Model ---

export type SettingsViewModel = {
  firstName?: string;
  whyPrimary?: string;
  morningReminderTime: string;
  eveningReminderTime: string;
  notificationsEnabled: boolean;
  notificationPermission: string;
  analyticsOptIn: boolean;
  appVersion: string;
};

/**
 * Build the settings view model from storage.
 */
export async function getSettingsViewModel(): Promise<SettingsViewModel> {
  const [profile, notifPrefs, analyticsConsent, permStatus, scheduledMeta] =
    await Promise.all([
      getItem<Partial<UserProfileLocal>>(STORAGE_KEYS.USER_PROFILE, {}),
      getItem<NotificationPreferences>(STORAGE_KEYS.NOTIFICATION_PREFS, {
        enabled: false,
      }),
      getAnalyticsConsent(),
      getNotificationPermissionStatus(),
      getScheduledReminderMetadata(),
    ]);

  return {
    firstName: profile.firstName,
    whyPrimary: profile.whyPrimary,
    morningReminderTime:
      scheduledMeta.preferences.morningTime ?? "08:00",
    eveningReminderTime:
      scheduledMeta.preferences.eveningTime ?? "20:00",
    notificationsEnabled:
      notifPrefs.enabled && canScheduleNotifications(permStatus),
    notificationPermission: permStatus,
    analyticsOptIn: analyticsConsent,
    appVersion: "1.0.0", // TODO: read from app.json / Constants
  };
}

// --- Reminder Actions ---

export type ReminderUpdateResult = {
  success: boolean;
  scheduled: boolean;
  error?: string;
};

/**
 * Update reminder times and reschedule notifications.
 * Safe/idempotent — fails gracefully if permission denied.
 */
export async function updateReminderTimes(input: {
  morningTime: string;
  eveningTime: string;
  morningEnabled: boolean;
  eveningEnabled: boolean;
  whyShort?: string;
}): Promise<ReminderUpdateResult> {
  try {
    // Save preferences locally
    await setItem<NotificationPreferences>(STORAGE_KEYS.NOTIFICATION_PREFS, {
      morningReminderTime: input.morningTime,
      eveningReminderTime: input.eveningTime,
      enabled: input.morningEnabled || input.eveningEnabled,
    });

    // Reschedule if any reminder is enabled
    if (input.morningEnabled || input.eveningEnabled) {
      const prefs: ReminderPreferences = {
        morningTime: input.morningTime,
        eveningTime: input.eveningTime,
        morningEnabled: input.morningEnabled,
        eveningEnabled: input.eveningEnabled,
        whyShort: input.whyShort,
      };
      const scheduled = await rescheduleDailyReminders(prefs);
      return { success: true, scheduled };
    }

    // All disabled — cancel any existing
    await cancelDailyReminders();
    return { success: true, scheduled: false };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, scheduled: false, error: message };
  }
}

// --- Analytics Consent ---

export type ConsentUpdateResult = {
  success: boolean;
  enabled: boolean;
};

/**
 * Toggle analytics consent. Persists state and clears queue if opting out.
 */
export async function toggleAnalyticsConsent(
  enabled: boolean,
): Promise<ConsentUpdateResult> {
  await setAnalyticsConsent(enabled);
  if (!enabled) {
    await clearQueue();
  }
  return { success: true, enabled };
}

// --- Update Name ---

export async function updateFirstName(name: string): Promise<void> {
  const profile = await getItem<Partial<UserProfileLocal>>(
    STORAGE_KEYS.USER_PROFILE,
    {},
  );
  await setItem(STORAGE_KEYS.USER_PROFILE, {
    ...profile,
    firstName: name.trim(),
  });
}

// --- Feedback ---

/**
 * Submit feedback from settings. Wires to Supabase transport.
 * Returns structured result (never throws).
 */
export async function submitFeedbackFromSettings(
  category: string,
  message: string,
): Promise<FeedbackResult> {
  const config = getSupabaseConfig();
  if (!config) {
    return { success: false, error: "Feedback service not available" };
  }
  return submitFeedback({
    category,
    message,
    appVersion: "1.0.0",
    supabaseConfig: config,
  });
}

// --- Delete Local Data ---

export type DeleteResult = {
  success: boolean;
  error?: string;
  message: string;
};

/**
 * Delete all local app data. Routes user to onboarding after.
 * Honest: does NOT claim server-side deletion of anonymous analytics.
 */
export async function deleteLocalAppData(): Promise<DeleteResult> {
  try {
    await clearAll();
    return {
      success: true,
      message:
        "All local data has been deleted. Anonymous analytics previously sent cannot be recalled, as they contain no identifying information.",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return {
      success: false,
      error: message,
      message: "Failed to delete local data. Please try again.",
    };
  }
}
