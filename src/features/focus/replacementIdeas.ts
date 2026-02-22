/**
 * Replacement activity ideas for focus blocks.
 * Gentle suggestions for what to do instead of reaching for the phone.
 */

export type ReplacementIdea = {
  id: string;
  label: string;
};

export const REPLACEMENT_IDEAS: readonly ReplacementIdea[] = [
  { id: "walk", label: "Take a short walk" },
  { id: "water", label: "Drink some water" },
  { id: "breathe", label: "Take 3 deep breaths" },
  { id: "notes", label: "Write a quick note" },
  { id: "stretch", label: "Do a quick stretch" },
  { id: "window", label: "Look out the window" },
] as const;

/** Get a random replacement idea. */
export function getRandomReplacementIdea(): ReplacementIdea {
  return REPLACEMENT_IDEAS[
    Math.floor(Math.random() * REPLACEMENT_IDEAS.length)
  ];
}
