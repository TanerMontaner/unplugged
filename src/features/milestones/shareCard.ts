/**
 * Milestone share payload builder — deterministic, no personal data.
 *
 * Pure function. No storage, no UI, no Date.now().
 * Tone: earned, calm, celebratory (Unplugged brand).
 */
import type { MilestoneDefinition } from "./contracts";

export type MilestoneSharePayload = {
  title: string;
  subtitle: string;
  days: number;
  plainText: string;
};

/**
 * Build a share-ready payload for an unlocked milestone.
 * No personal data included by default.
 */
export function buildMilestoneSharePayload(
  milestone: MilestoneDefinition,
): MilestoneSharePayload {
  const title = `${milestone.streakThreshold} days of presence`;
  const subtitle = milestone.label;

  const plainText = [
    `${milestone.streakThreshold} days of choosing presence.`,
    `${milestone.label} — ${milestone.description}.`,
    "",
    "Unplugged — keep the flame alive.",
  ].join("\n");

  return {
    title,
    subtitle,
    days: milestone.streakThreshold,
    plainText,
  };
}
