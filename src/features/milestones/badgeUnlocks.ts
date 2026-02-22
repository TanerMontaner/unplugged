/**
 * Badge unlock helpers — pure functions for milestone detection.
 *
 * No storage, no UI, no Date.now().
 * Entitlement parameter controls premium visibility:
 *   - "free" (default): only free-tier milestones
 *   - "premium": free + premium milestones
 *   - "all": all milestones regardless of tier (for aspirational display)
 */
import type { MilestoneDefinition, MilestoneTier } from "./contracts";
import { MILESTONES } from "./milestones";

type Entitlement = "free" | "premium" | "all";

function isAccessible(
  milestone: MilestoneDefinition,
  entitlement: Entitlement,
): boolean {
  if (entitlement === "all") return true;
  if (entitlement === "premium") return true;
  return milestone.tier === "free";
}

/**
 * Get the next milestone the user hasn't yet reached.
 *
 * @param streakCount - current streak count
 * @param entitlement - "free" skips premium, "premium"/"all" includes them
 * @returns the next milestone definition, or undefined if all reached
 */
export function getNextMilestone(
  streakCount: number,
  entitlement: Entitlement = "all",
): MilestoneDefinition | undefined {
  return MILESTONES.find(
    (m) => m.streakThreshold > streakCount && isAccessible(m, entitlement),
  );
}

/**
 * Get all milestones the user has unlocked (streak >= threshold).
 *
 * @param streakCount - current streak count
 * @param entitlement - controls which tiers are counted as unlocked
 * @returns array of unlocked milestone definitions in ascending order
 */
export function getUnlockedMilestones(
  streakCount: number,
  entitlement: Entitlement = "all",
): MilestoneDefinition[] {
  return MILESTONES.filter(
    (m) => m.streakThreshold <= streakCount && isAccessible(m, entitlement),
  );
}

/**
 * Detect newly unlocked milestones when streak changes.
 * Returns only milestones whose thresholds fall in (previousStreak, nextStreak].
 *
 * @param previousStreak - streak before the change
 * @param nextStreak - streak after the change
 * @param entitlement - controls which tiers can be unlocked
 * @returns array of newly unlocked milestone definitions
 */
export function detectNewUnlocks(
  previousStreak: number,
  nextStreak: number,
  entitlement: Entitlement = "all",
): MilestoneDefinition[] {
  if (nextStreak <= previousStreak) return [];

  return MILESTONES.filter(
    (m) =>
      m.streakThreshold > previousStreak &&
      m.streakThreshold <= nextStreak &&
      isAccessible(m, entitlement),
  );
}
