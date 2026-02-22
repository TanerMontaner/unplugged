/**
 * Science-safe focus facts — approved wording only.
 * Sources: Gloria Mark (UC Irvine), ultradian rhythm research.
 * No exact guarantees, no "proven" claims. See design doc Section 14.
 */

export const SCIENCE_FACTS: readonly string[] = [
  "Many people work best in longer uninterrupted blocks.",
  "Research on ultradian rhythms often discusses ~90-minute cycles.",
  "After an interruption, people often need ~23 minutes to fully get back on task.",
  "Even short phone-free periods may help reduce perceived stress.",
  "Intentional breaks between focus blocks can help sustain attention.",
] as const;

/** Get a random science fact for display. */
export function getRandomScienceFact(): string {
  return SCIENCE_FACTS[Math.floor(Math.random() * SCIENCE_FACTS.length)];
}
