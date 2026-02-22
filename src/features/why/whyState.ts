/**
 * Why state — local-first CRUD for the user's "why" and widget-safe short.
 * Reads/writes from UserProfileLocal in storage.
 * Uses whyFormatter as single source of truth for short derivation.
 */
import { getItem, setItem } from "../../core/storage/storage";
import { STORAGE_KEYS } from "../../core/storage/keys";
import type { UserProfileLocal } from "../../types";
import type { WhyData } from "./contracts";
import { deriveWidgetSafeWhyShort, normalizeWhyText } from "./whyFormatter";

/**
 * Load current why state from storage. Returns null if no profile or no why set.
 */
export async function loadWhyState(): Promise<WhyData | null> {
  const profile = await getItem<Partial<UserProfileLocal>>(
    STORAGE_KEYS.USER_PROFILE,
    {},
  );

  if (!profile.whyPrimary) return null;

  return {
    primary: profile.whyPrimary,
    short: profile.whyShort ?? deriveWidgetSafeWhyShort(profile.whyPrimary),
  };
}

/**
 * Save why state to storage (updates UserProfileLocal fields).
 */
export async function saveWhyState(data: WhyData): Promise<void> {
  const profile = await getItem<Partial<UserProfileLocal>>(
    STORAGE_KEYS.USER_PROFILE,
    {},
  );
  await setItem(STORAGE_KEYS.USER_PROFILE, {
    ...profile,
    whyPrimary: data.primary,
    whyShort: data.short,
  });
}

/**
 * Update the primary why text. Normalizes and regenerates short.
 * Returns the new WhyData.
 */
export async function updateWhyPrimary(rawPrimary: string): Promise<WhyData> {
  const normalized = normalizeWhyText(rawPrimary);
  const short = deriveWidgetSafeWhyShort(normalized);
  const data: WhyData = { primary: normalized, short };
  await saveWhyState(data);
  return data;
}

/**
 * Regenerate the short version from the current primary.
 * Returns the short string (also persists it).
 */
export async function regenerateWhyShort(): Promise<string> {
  const current = await loadWhyState();
  if (!current) return "";
  const short = deriveWidgetSafeWhyShort(current.primary);
  await saveWhyState({ ...current, short });
  return short;
}
