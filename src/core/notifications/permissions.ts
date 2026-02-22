/**
 * Notification permission service.
 *
 * Wraps expo-notifications permission API with normalized statuses.
 * NEVER requests permission automatically — only via explicit requestNotificationPermission() call.
 */
import * as Notifications from "expo-notifications";
import type {
  NotificationPermissionStatus,
  PermissionRequestResult,
} from "./contracts";

/**
 * Map expo-notifications permission status to our normalized enum.
 */
function mapExpoStatus(
  status: Notifications.PermissionStatus,
): NotificationPermissionStatus {
  switch (status) {
    case Notifications.PermissionStatus.GRANTED:
      return "granted";
    case Notifications.PermissionStatus.DENIED:
      return "denied";
    case Notifications.PermissionStatus.UNDETERMINED:
      return "undetermined";
    default:
      return "unsupported";
  }
}

/**
 * Get current notification permission status without prompting.
 */
export async function getNotificationPermissionStatus(): Promise<NotificationPermissionStatus> {
  try {
    const settings = await Notifications.getPermissionsAsync();
    if (settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
      return "provisional";
    }
    return mapExpoStatus(settings.status);
  } catch {
    return "unsupported";
  }
}

/**
 * Explicitly request notification permission.
 * This MUST only be called from a UI action (never on startup/import).
 *
 * Analytics hook: notification_permission_prompted (caller should track)
 * Analytics hook: notification_permission_result (caller should track)
 */
export async function requestNotificationPermission(): Promise<PermissionRequestResult> {
  try {
    const before = await Notifications.getPermissionsAsync();
    const after = await Notifications.requestPermissionsAsync();

    const beforeStatus = mapExpoStatus(before.status);
    const afterStatus =
      after.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
        ? "provisional"
        : mapExpoStatus(after.status);

    return {
      status: afterStatus,
      changed: beforeStatus !== afterStatus,
    };
  } catch {
    return { status: "unsupported", changed: false };
  }
}

/**
 * Check whether the given status allows scheduling notifications.
 */
export function canScheduleNotifications(
  status: NotificationPermissionStatus,
): boolean {
  return status === "granted" || status === "provisional";
}
