/**
 * Shared types for the notification subsystem.
 * No runtime logic — types only.
 */

/**
 * Normalized notification permission status.
 * Maps platform-specific values into app-friendly variants.
 */
export type NotificationPermissionStatus =
  | "undetermined"
  | "granted"
  | "denied"
  | "provisional"
  | "unsupported";

/**
 * Notification time preferences stored locally.
 */
export type ReminderPreferences = {
  morningTime: string; // HH:mm
  eveningTime: string; // HH:mm
  morningEnabled: boolean;
  eveningEnabled: boolean;
  whyShort?: string; // optional personalized "why" for copy
};

/**
 * Metadata about currently scheduled notifications.
 * Persisted in AsyncStorage for idempotent rescheduling.
 */
export type ScheduledReminderMeta = {
  morningNotificationId?: string;
  eveningNotificationId?: string;
  scheduledAt: string; // ISO timestamp of last schedule call
  preferences: ReminderPreferences;
};

/**
 * Notification payload type — used for deep link routing.
 */
export type NotificationPayloadType = "morning_reminder" | "evening_reminder";

/**
 * Payload attached to local notifications for routing on tap.
 */
export type NotificationPayload = {
  type: NotificationPayloadType;
};

/**
 * Result of a permission request.
 */
export type PermissionRequestResult = {
  status: NotificationPermissionStatus;
  changed: boolean;
};
