/**
 * Premium entitlement status — cached locally, synced from RevenueCat.
 */
import { getItem, setItem } from "../storage/storage";
import { STORAGE_KEYS } from "../storage/keys";
import type { PremiumEntitlementSnapshot } from "../../types";

const DEFAULT_SNAPSHOT: PremiumEntitlementSnapshot = {
  status: "free",
  isPremiumUnlocked: false,
  source: "default",
  updatedAtISO: new Date().toISOString(),
};

export async function getPremiumStatus(): Promise<PremiumEntitlementSnapshot> {
  return getItem(STORAGE_KEYS.PREMIUM_CACHE, DEFAULT_SNAPSHOT);
}

export async function isPremiumUnlocked(): Promise<boolean> {
  const snapshot = await getPremiumStatus();
  return snapshot.isPremiumUnlocked;
}

export async function cachePremiumStatus(
  snapshot: PremiumEntitlementSnapshot,
): Promise<void> {
  await setItem(STORAGE_KEYS.PREMIUM_CACHE, snapshot);
}
