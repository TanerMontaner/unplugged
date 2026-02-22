/**
 * Premium feature contracts.
 * Function signatures only — no implementation.
 */
import type { PremiumEntitlementSnapshot, PremiumFeature, PremiumStatus } from "../../types";

/** Paywall trigger reasons. */
export type PaywallTrigger =
  | "first_evening_checkin"
  | "day_3_fallback"
  | "premium_feature_tap"
  | "widget_teaser"
  | "milestone_celebration";

/** Paywall suppression reasons. */
export type PaywallSuppression =
  | "just_missed"
  | "stacked_with_progressive"
  | "cooldown_active"
  | "already_premium";

/** Paywall eligibility result. */
export type PaywallEligibility = {
  shouldShow: boolean;
  trigger?: PaywallTrigger;
  suppression?: PaywallSuppression;
};
