/**
 * Premium/monetization types.
 * No runtime logic — types only.
 */

export type PremiumStatus = "free" | "trial" | "active" | "expired";

export type PremiumEntitlementSnapshot = {
  status: PremiumStatus;
  isPremiumUnlocked: boolean;
  source: "revenuecat" | "cache" | "default";
  updatedAtISO: string;
  expiresAtISO?: string;
  trialEndsAtISO?: string;
};

/**
 * Premium feature identifiers for gating.
 */
export type PremiumFeature =
  | "widgets"
  | "advanced_milestones"
  | "custom_pledges"
  | "insights"
  | "focus_presets"
  | "streak_freeze"
  | "themes";
