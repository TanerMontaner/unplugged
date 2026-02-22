/**
 * Core domain types for Unplugged.
 * No runtime logic — types only.
 */

// --- Daily Status ---

export type DailyStatus = "unpledged" | "pledged" | "checked_yes" | "checked_no";

// --- Streak State (THE backbone type) ---

export type StreakState = {
  streakCount: number;
  bestStreak: number;
  lastPledgeLocalDate?: string; // YYYY-MM-DD in user locale
  lastCheckinLocalDate?: string;
  todayStatus: DailyStatus;
  freezeTokensRemaining: number; // premium feature
  pendingRetroCheckinForDate?: string;
  graceWindowEndsAtISO?: string;
  version: 1;
};

// --- User Profile (local-only) ---

export type UserProfileLocal = {
  anonymousId: string;
  firstName?: string;
  whyPrimary?: string;
  whyShort?: string; // max 42 chars, widget-safe
  timezone: string;
  analyticsOptIn: boolean;
  createdAt: string; // ISO string
  onboardingCompleted: boolean;

  // Onboarding v2 survey data
  detoxTargets?: string[];
  dailyTimeLost?: string;
  lifeImpacts?: string[];
  priorAttempts?: string;
  targetStreakDays?: number;
  commitmentMade?: boolean;
  commitmentText?: string;
};

// --- Onboarding ---

export type OnboardingStep =
  | "welcome"
  | "detox_targets"
  | "time_lost"
  | "life_impact"
  | "prior_attempts"
  | "why"
  | "name"
  | "personal_plan"
  | "science_benefits"
  | "challenge_length"
  | "commitment"
  | "paywall"
  | "first_pledge"
  | "reminder_time"
  | "complete";

export type OnboardingProgress = {
  currentStep: OnboardingStep;
  completed: boolean;
  whySet: boolean;
  firstPledgeTaken: boolean;
  reminderTimeSet: boolean;
  detoxTargetsSet: boolean;
  commitmentMade: boolean;
  paywallSeen: boolean;
  paywallResult: "subscribed" | "dismissed" | "skipped" | null;
};

// --- Daily Check-in Record ---

export type CheckinStatus = "pending" | "checked_yes" | "checked_no" | "missed";

export type DailyCheckinRecord = {
  localDateKey: string; // YYYY-MM-DD
  pledgeText: string;
  pledgedAtISO?: string;
  checkinStatus: CheckinStatus;
  checkinAtISO?: string;
  triggerCategory?: string;
  reflectionNote?: string;
  streakAfterCheckin?: number;
};

// --- Focus Session ---

export type FocusSessionStatus = "active" | "paused" | "completed" | "cancelled";

export type FocusTargetKind = "time"; // extensible: "words" later

export type FocusSession = {
  id: string;
  modeId: string;
  startedAtISO: string;
  endedAtISO?: string;
  status: FocusSessionStatus;
  interruptionsCount: number;
  targetKind: FocusTargetKind;
  targetMinutes: number;
};

// --- Notification Preferences ---

export type NotificationPreferences = {
  morningReminderTime?: string; // HH:mm
  eveningReminderTime?: string; // HH:mm
  enabled: boolean;
};

// --- Trigger Categories (for "Not really" reflections) ---

export type TriggerCategory =
  | "social_media"
  | "news"
  | "videos"
  | "games"
  | "messaging"
  | "boredom"
  | "stress"
  | "habit"
  | "other";
