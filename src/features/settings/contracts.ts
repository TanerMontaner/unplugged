/**
 * Settings feature contracts.
 * Function signatures only — no implementation.
 */

export type SettingsData = {
  firstName?: string;
  whyPrimary?: string;
  morningReminderTime?: string; // HH:mm
  eveningReminderTime?: string; // HH:mm
  hapticsEnabled: boolean;
  analyticsOptIn: boolean;
};

export type FeedbackCategory = "bug" | "feature" | "general";

export type FeedbackSubmission = {
  category: FeedbackCategory;
  message: string;
  appVersion: string;
  anonymousId: string;
};
