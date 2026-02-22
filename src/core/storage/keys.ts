/**
 * Centralized storage keys.
 * All AsyncStorage access must use these keys.
 */

const PREFIX = "@unplugged/";

export const STORAGE_KEYS = {
  /** App schema version for migrations. */
  SCHEMA_VERSION: `${PREFIX}schema_version`,

  /** User profile (UserProfileLocal). */
  USER_PROFILE: `${PREFIX}user_profile`,

  /** Streak state (StreakState). */
  STREAK_STATE: `${PREFIX}streak_state`,

  /** Check-in history (DailyCheckinRecord[]). */
  CHECKIN_HISTORY: `${PREFIX}checkin_history`,

  /** Notification preferences (NotificationPreferences). */
  NOTIFICATION_PREFS: `${PREFIX}notification_prefs`,

  /** Onboarding progress (OnboardingProgress). */
  ONBOARDING_STATE: `${PREFIX}onboarding_state`,

  /** Progressive setup state (ProgressiveSetupState). */
  PROGRESSIVE_SETUP_STATE: `${PREFIX}progressive_setup_state`,

  /** Analytics event queue (QueuedEvent[]). */
  ANALYTICS_QUEUE: `${PREFIX}analytics_queue`,

  /** Cached premium entitlement snapshot (PremiumEntitlementSnapshot). */
  PREMIUM_CACHE: `${PREFIX}premium_cache`,

  /** Widget payload cache (WidgetPayloadV1). */
  WIDGET_PAYLOAD_CACHE: `${PREFIX}widget_payload_cache`,

  /** Milestone unlock state (MilestoneState). */
  MILESTONE_STATE: `${PREFIX}milestone_state`,

  /** Scheduled notification IDs. */
  NOTIFICATION_IDS: `${PREFIX}notification_ids`,

  /** Analytics consent state (boolean). */
  ANALYTICS_CONSENT: `${PREFIX}analytics_consent`,
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
