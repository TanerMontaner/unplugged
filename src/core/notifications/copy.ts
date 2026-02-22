/**
 * Notification copy helpers.
 *
 * Calm, identity-based, non-shaming copy for morning and evening reminders.
 * Supports optional personalized "why" text insertion.
 */

type CopyVariant = {
  title: string;
  body: string;
};

const MORNING_VARIANTS: readonly CopyVariant[] = [
  {
    title: "Good morning",
    body: "Take a moment to set your intention for today.",
  },
  {
    title: "A new day begins",
    body: "Your daily pledge is waiting when you\u2019re ready.",
  },
  {
    title: "Rise with intention",
    body: "Start today with a moment of presence.",
  },
];

const MORNING_VARIANTS_WITH_WHY: readonly CopyVariant[] = [
  {
    title: "Good morning",
    body: "Remember why: {why}. Set your pledge.",
  },
  {
    title: "A new day begins",
    body: "{why} \u2014 your daily pledge is waiting.",
  },
  {
    title: "Rise with intention",
    body: "You chose this for a reason: {why}.",
  },
];

const EVENING_VARIANTS: readonly CopyVariant[] = [
  {
    title: "How was today?",
    body: "Take a moment to reflect on your pledge.",
  },
  {
    title: "Evening check-in",
    body: "Did you honor your intention today?",
  },
  {
    title: "Time to reflect",
    body: "Your evening check-in is ready.",
  },
];

const EVENING_VARIANTS_WITH_WHY: readonly CopyVariant[] = [
  {
    title: "How was today?",
    body: "You pledged for {why}. How did it go?",
  },
  {
    title: "Evening check-in",
    body: "Did you honor your intention today? {why}.",
  },
  {
    title: "Time to reflect",
    body: "Reflect on today \u2014 {why}.",
  },
];

/**
 * Interpolate personalized "why" into copy template.
 */
function interpolateWhy(copy: CopyVariant, why: string): CopyVariant {
  return {
    title: copy.title,
    body: copy.body.replace("{why}", why),
  };
}

/**
 * Select a copy variant deterministically by index (wraps around).
 */
function selectVariant(
  variants: readonly CopyVariant[],
  index: number,
): CopyVariant {
  return variants[Math.abs(index) % variants.length];
}

/**
 * Get morning reminder copy.
 * @param whyShort - Optional personalized "why" text (max 42 chars)
 * @param variantIndex - Optional index for deterministic selection (e.g., day number)
 */
export function getMorningReminderCopy(
  whyShort?: string,
  variantIndex = 0,
): CopyVariant {
  if (whyShort && whyShort.trim().length > 0) {
    const variant = selectVariant(MORNING_VARIANTS_WITH_WHY, variantIndex);
    return interpolateWhy(variant, whyShort.trim());
  }
  return selectVariant(MORNING_VARIANTS, variantIndex);
}

/**
 * Get evening reminder copy.
 * @param whyShort - Optional personalized "why" text (max 42 chars)
 * @param variantIndex - Optional index for deterministic selection (e.g., day number)
 */
export function getEveningReminderCopy(
  whyShort?: string,
  variantIndex = 0,
): CopyVariant {
  if (whyShort && whyShort.trim().length > 0) {
    const variant = selectVariant(EVENING_VARIANTS_WITH_WHY, variantIndex);
    return interpolateWhy(variant, whyShort.trim());
  }
  return selectVariant(EVENING_VARIANTS, variantIndex);
}
