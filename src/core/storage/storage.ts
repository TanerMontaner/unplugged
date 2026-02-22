/**
 * Typed wrapper around AsyncStorage.
 * All local storage access must go through this module.
 * Never crashes on corrupted data — falls back to defaults.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { safeJsonParse, safeJsonStringify } from "../../utils/json";
import type { StorageKey } from "./keys";

/**
 * Get a typed value from storage.
 * Returns fallback if key is missing or value is corrupted.
 */
export async function getItem<T>(key: StorageKey, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return safeJsonParse(raw, fallback);
  } catch {
    return fallback;
  }
}

/**
 * Set a typed value in storage.
 * Silently fails if serialization or write fails.
 */
export async function setItem<T>(key: StorageKey, value: T): Promise<void> {
  try {
    const serialized = safeJsonStringify(value);
    if (serialized === null) return;
    await AsyncStorage.setItem(key, serialized);
  } catch {
    // Silently fail — storage write errors should not crash the app
  }
}

/**
 * Remove a value from storage.
 */
export async function removeItem(key: StorageKey): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // Silently fail
  }
}

/**
 * Clear all app storage keys.
 * Used for "delete local data" in settings.
 */
export async function clearAll(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const appKeys = keys.filter((k) => k.startsWith("@unplugged/"));
    if (appKeys.length > 0) {
      await AsyncStorage.multiRemove(appKeys);
    }
  } catch {
    // Silently fail
  }
}
