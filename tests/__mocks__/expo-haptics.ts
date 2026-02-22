export const ImpactFeedbackStyle = {
  Light: "light",
  Medium: "medium",
  Heavy: "heavy",
} as const;

export async function impactAsync(_style?: string): Promise<void> {
  // no-op in tests
}
