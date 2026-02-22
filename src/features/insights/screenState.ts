/**
 * Insights screen state resolver.
 * Determines which UI variant to show based on premium status and data.
 */
import type { InsightsSnapshot } from "./contracts";

export type InsightsScreenState =
  | "premium_full"
  | "premium_insufficient"
  | "free_teaser"
  | "error";

type ScreenStateInput = {
  isPremium: boolean;
  snapshot: InsightsSnapshot | null;
};

/** Resolve the insights screen state from premium + data status. */
export function resolveInsightsScreenState(
  input: ScreenStateInput,
): InsightsScreenState {
  if (!input.snapshot) return "error";
  if (!input.isPremium) return "free_teaser";

  const hasData = input.snapshot.checkinSuccess.status === "ok";
  return hasData ? "premium_full" : "premium_insufficient";
}
