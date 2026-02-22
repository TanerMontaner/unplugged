/**
 * Milestones feature contracts.
 * Function signatures only — no implementation.
 */

export type MilestoneTier = "free" | "premium";

export type MilestoneDefinition = {
  id: string;
  streakThreshold: number;
  label: string;
  description: string;
  tier: MilestoneTier;
  // Future: Vela visual change info
};

export type MilestoneUnlock = {
  milestoneId: string;
  unlockedAtISO: string;
  streakAtUnlock: number;
};

export type MilestoneState = {
  unlocked: MilestoneUnlock[];
  nextMilestoneThreshold: number;
};

/** Free-tier milestones. */
export const FREE_MILESTONES: readonly MilestoneDefinition[] = [
  { id: "m_3", streakThreshold: 3, label: "First Spark", description: "3 days of intention", tier: "free" },
  { id: "m_7", streakThreshold: 7, label: "One Week", description: "7 days of presence", tier: "free" },
  { id: "m_14", streakThreshold: 14, label: "Two Weeks", description: "Building momentum", tier: "free" },
  { id: "m_30", streakThreshold: 30, label: "One Month", description: "A real habit", tier: "free" },
] as const;

/** Premium milestones (visible but locked for free users). */
export const PREMIUM_MILESTONES: readonly MilestoneDefinition[] = [
  { id: "m_60", streakThreshold: 60, label: "60 Days", description: "Deeply rooted", tier: "premium" },
  { id: "m_90", streakThreshold: 90, label: "90 Days", description: "Transformation", tier: "premium" },
  { id: "m_180", streakThreshold: 180, label: "Half Year", description: "A way of life", tier: "premium" },
  { id: "m_365", streakThreshold: 365, label: "One Year", description: "Golden Hour", tier: "premium" },
] as const;
