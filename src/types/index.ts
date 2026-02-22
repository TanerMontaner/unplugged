/**
 * Barrel export for all domain types.
 */
export type {
  DailyStatus,
  StreakState,
  UserProfileLocal,
  OnboardingStep,
  OnboardingProgress,
  CheckinStatus,
  DailyCheckinRecord,
  FocusSessionStatus,
  FocusTargetKind,
  FocusSession,
  NotificationPreferences,
  TriggerCategory,
} from "./domain";

export type {
  PremiumStatus,
  PremiumEntitlementSnapshot,
  PremiumFeature,
} from "./premium";

export type {
  VelaState,
  WidgetPayloadV1,
} from "./widget";

export type {
  AnalyticsEvent,
  QueuedEvent,
} from "./analytics";
