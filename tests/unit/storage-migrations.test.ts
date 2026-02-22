import { runMigrationsIfNeeded, CURRENT_SCHEMA_VERSION } from "../../src/core/storage/migrations";
import { STORAGE_KEYS } from "../../src/core/storage/keys";

// Mock AsyncStorage
const mockStore: Record<string, string> = {};

jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn((key: string) => Promise.resolve(mockStore[key] ?? null)),
  setItem: jest.fn((key: string, value: string) => {
    mockStore[key] = value;
    return Promise.resolve();
  }),
  removeItem: jest.fn((key: string) => {
    delete mockStore[key];
    return Promise.resolve();
  }),
  getAllKeys: jest.fn(() => Promise.resolve(Object.keys(mockStore))),
  multiRemove: jest.fn((keys: string[]) => {
    for (const k of keys) delete mockStore[k];
    return Promise.resolve();
  }),
}));

beforeEach(() => {
  Object.keys(mockStore).forEach((k) => delete mockStore[k]);
});

describe("storage migrations", () => {
  it("should migrate from version 0 to current", async () => {
    // No version stored = version 0
    const result = await runMigrationsIfNeeded();
    expect(result.migrated).toBe(true);
    expect(result.fromVersion).toBe(0);
    expect(result.toVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(mockStore[STORAGE_KEYS.SCHEMA_VERSION]).toBe(String(CURRENT_SCHEMA_VERSION));
  });

  it("should be idempotent when already at current version", async () => {
    mockStore[STORAGE_KEYS.SCHEMA_VERSION] = String(CURRENT_SCHEMA_VERSION);
    const result = await runMigrationsIfNeeded();
    expect(result.migrated).toBe(false);
    expect(result.fromVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(result.toVersion).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("should handle corrupted version gracefully", async () => {
    mockStore[STORAGE_KEYS.SCHEMA_VERSION] = "not_a_number";
    const result = await runMigrationsIfNeeded();
    // NaN is treated as current to avoid loop
    expect(result.migrated).toBe(false);
    // Version should be set to current after fix
    expect(mockStore[STORAGE_KEYS.SCHEMA_VERSION]).toBe(String(CURRENT_SCHEMA_VERSION));
  });

  it("should idempotent on repeated runs", async () => {
    await runMigrationsIfNeeded();
    const result = await runMigrationsIfNeeded();
    expect(result.migrated).toBe(false);
    expect(result.toVersion).toBe(CURRENT_SCHEMA_VERSION);
  });
});
