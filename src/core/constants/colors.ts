/**
 * Semantic color palette from design doc Section 2.
 * Do not use amber for everything — amber is for earned moments only.
 */
export const colors = {
  /** Primary background (rest, stillness) */
  background: "#0f0f0f",
  /** Primary text (warm readability) */
  text: "#f5f2ed",
  /** Active progress, buttons, "in progress" */
  accent: "#5bb5a2",
  /** Milestone glow, Vela core, "earned" — use sparingly */
  amber: "#e8a838",
  /** Supporting text, inactive states */
  muted: "#6b7280",
} as const;
