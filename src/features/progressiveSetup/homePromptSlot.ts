/**
 * Home prompt slot resolver — decides which prompt (if any) to show.
 *
 * Priority: retro check-in > progressive setup.
 * At most one prompt in the slot at any time.
 *
 * Pure function. No storage, no UI, no Date.now().
 */
import type { ProgressiveSetupPrompt } from "./contracts";

type PromptSlotInput = {
  retroPromptAvailable: boolean;
  progressivePrompt: ProgressiveSetupPrompt | null;
};

type PromptSlotResult = {
  type: "retro" | "progressive" | "none";
  progressivePrompt: ProgressiveSetupPrompt | null;
};

/**
 * Resolve which prompt to show in the Home prompt slot.
 * Retro prompt always wins over progressive prompt.
 */
export function resolveHomePromptSlot(input: PromptSlotInput): PromptSlotResult {
  if (input.retroPromptAvailable) {
    return { type: "retro", progressivePrompt: null };
  }

  if (input.progressivePrompt) {
    return { type: "progressive", progressivePrompt: input.progressivePrompt };
  }

  return { type: "none", progressivePrompt: null };
}
