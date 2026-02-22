/**
 * Schema version migration system.
 * Runs on app startup to handle data format changes.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEYS } from "./keys";

/** Current schema version. Bump when data format changes. */
export const CURRENT_SCHEMA_VERSION = 1;

type MigrationFn = () => Promise<void>;

/**
 * Migration registry.
 * Key = target version. Value = migration function to run.
 * Migrations run in order from stored version to current.
 */
const migrations: Record<number, MigrationFn> = {
  // Version 1: initial schema — no migration needed from 0
  1: async () => {
    // No-op: initial schema version marker
  },
};

/**
 * Run any pending migrations.
 * Idempotent — safe to call multiple times.
 */
export async function runMigrationsIfNeeded(): Promise<{
  migrated: boolean;
  fromVersion: number;
  toVersion: number;
}> {
  let storedVersionRaw: string | null = null;
  try {
    storedVersionRaw = await AsyncStorage.getItem(STORAGE_KEYS.SCHEMA_VERSION);
  } catch {
    // If we can't read, assume version 0
  }

  const storedVersion = storedVersionRaw ? parseInt(storedVersionRaw, 10) : 0;

  if (isNaN(storedVersion) || storedVersion >= CURRENT_SCHEMA_VERSION) {
    // Already up to date (or corrupted — treat as current to avoid loop)
    if (isNaN(storedVersion)) {
      await safeSetVersion(CURRENT_SCHEMA_VERSION);
    }
    return { migrated: false, fromVersion: storedVersion || 0, toVersion: CURRENT_SCHEMA_VERSION };
  }

  // Run migrations in order
  for (let v = storedVersion + 1; v <= CURRENT_SCHEMA_VERSION; v++) {
    const migration = migrations[v];
    if (migration) {
      await migration();
    }
  }

  await safeSetVersion(CURRENT_SCHEMA_VERSION);

  return { migrated: true, fromVersion: storedVersion, toVersion: CURRENT_SCHEMA_VERSION };
}

async function safeSetVersion(version: number): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SCHEMA_VERSION, String(version));
  } catch {
    // Best effort
  }
}
