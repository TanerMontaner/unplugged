/**
 * Sharing wrapper — isolates Expo Sharing APIs.
 *
 * Provides a clean function for sharing milestone cards.
 * Handles availability checks and error states gracefully.
 */
import * as Sharing from "expo-sharing";
import type { MilestoneSharePayload } from "../../features/milestones/shareCard";
import type { MilestoneBadgeStatus } from "../../features/milestones/milestoneStatus";

export type ShareResult = {
  success: boolean;
  reason?: "shared" | "unavailable" | "error" | "not_unlocked";
};

/** Only unlocked milestones can be shared. */
export function canShareMilestone(status: MilestoneBadgeStatus): boolean {
  return status === "unlocked";
}

/**
 * Share a milestone card via the OS share sheet.
 * Uses plain text fallback for v1 (no image generation).
 */
export async function shareMilestoneCard(
  payload: MilestoneSharePayload,
): Promise<ShareResult> {
  try {
    const available = await Sharing.isAvailableAsync();
    if (!available) {
      return { success: false, reason: "unavailable" };
    }

    // expo-sharing requires a file URI; for plain text, we share via the dialog message
    // Use Sharing.shareAsync with a dialogTitle for the best UX
    await Sharing.shareAsync("data:text/plain," + encodeURIComponent(payload.plainText), {
      dialogTitle: payload.title,
      mimeType: "text/plain",
    });

    // Analytics: milestone_share_completed
    return { success: true, reason: "shared" };
  } catch {
    // Analytics: milestone_share_failed
    return { success: false, reason: "error" };
  }
}
