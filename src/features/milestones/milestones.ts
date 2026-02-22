/**
 * Milestone definitions and lookup helpers.
 *
 * Pure data + pure functions. No storage, no UI, no Date.now().
 * Thresholds are data-driven — add/remove milestones by editing
 * FREE_MILESTONES / PREMIUM_MILESTONES in contracts.ts.
 */
import type { MilestoneDefinition } from "./contracts";
import { FREE_MILESTONES, PREMIUM_MILESTONES } from "./contracts";

/** All milestones in ascending threshold order. */
export const MILESTONES: readonly MilestoneDefinition[] = [
  ...FREE_MILESTONES,
  ...PREMIUM_MILESTONES,
].sort((a, b) => a.streakThreshold - b.streakThreshold);

/** Lookup a milestone by its exact streak threshold. */
export function getMilestoneAtThreshold(
  threshold: number,
): MilestoneDefinition | undefined {
  return MILESTONES.find((m) => m.streakThreshold === threshold);
}

/** Check if a milestone ID belongs to the premium tier. */
export function isMilestonePremium(milestoneId: string): boolean {
  const m = MILESTONES.find((ms) => ms.id === milestoneId);
  return m?.tier === "premium";
}
