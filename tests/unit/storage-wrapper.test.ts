import { getItem, setItem, removeItem, clearAll } from "../../src/core/storage/storage";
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

describe("storage wrapper", () => {
  it("should return fallback when key does not exist", async () => {
    const result = await getItem(STORAGE_KEYS.USER_PROFILE, { name: "default" });
    expect(result).toEqual({ name: "default" });
  });

  it("should round-trip set and get", async () => {
    const data = { streakCount: 5, bestStreak: 10 };
    await setItem(STORAGE_KEYS.STREAK_STATE, data);
    const result = await getItem(STORAGE_KEYS.STREAK_STATE, null);
    expect(result).toEqual(data);
  });

  it("should handle corrupted JSON gracefully", async () => {
    mockStore[STORAGE_KEYS.STREAK_STATE] = "{invalid json}}}";
    const result = await getItem(STORAGE_KEYS.STREAK_STATE, { streakCount: 0 });
    expect(result).toEqual({ streakCount: 0 });
  });

  it("should remove an item", async () => {
    await setItem(STORAGE_KEYS.USER_PROFILE, { name: "test" });
    await removeItem(STORAGE_KEYS.USER_PROFILE);
    const result = await getItem(STORAGE_KEYS.USER_PROFILE, null);
    expect(result).toBeNull();
  });

  it("should clear all app keys", async () => {
    mockStore["@unplugged/a"] = "1";
    mockStore["@unplugged/b"] = "2";
    mockStore["@other/c"] = "3";
    await clearAll();
    expect(mockStore["@other/c"]).toBe("3");
    expect(mockStore["@unplugged/a"]).toBeUndefined();
    expect(mockStore["@unplugged/b"]).toBeUndefined();
  });
});
