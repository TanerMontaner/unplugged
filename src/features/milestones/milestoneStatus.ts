/**
 * Milestone status derivation — maps milestone + streak + entitlement to a UI status.
 *
 * Pure function. No storage, no UI, no Date.now().
 */
import type { MilestoneDefinition } from "./contracts";
import { MILESTONES } from "./milestones";

export type MilestoneBadgeStatus = "unlocked" | "current" | "locked" | "locked_premium";

/** Derive the badge status for a single milestone. */
export function deriveMilestoneStatus(
  milestone: MilestoneDefinition,
  streakCount: number,
  isPremium: boolean,
): MilestoneBadgeStatus {
  const reached = streakCount >= milestone.streakThreshold;

  if (reached && milestone.tier === "free") return "unlocked";
  if (reached && milestone.tier === "premium" && isPremium) return "unlocked";
  if (reached && milestone.tier === "premium" && !isPremium) return "locked_premium";

  // Not yet reached
  if (milestone.tier === "premium" && !isPremium) return "locked_premium";

  // Find the next reachable milestone
  const nextReachable = MILESTONES.find(
    (m) => m.streakThreshold > streakCount && (m.tier === "free" || isPremium),
  );
  if (nextReachable && milestone.id === nextReachable.id) return "current";

  return "locked";
}
