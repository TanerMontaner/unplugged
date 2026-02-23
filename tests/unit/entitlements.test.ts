import { getPremiumStatus, isPremiumUnlocked } from "../../src/core/revenuecat/entitlements";

const mockStore: Record<string, string> = {};
jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: {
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
      keys.forEach((k) => delete mockStore[k]);
      return Promise.resolve();
    }),
  },
}));

beforeEach(() => {
  Object.keys(mockStore).forEach((k) => delete mockStore[k]);
});

describe("getPremiumStatus", () => {
  it("returns 'free' when no cache exists", async () => {
    const status = await getPremiumStatus();
    expect(status.status).toBe("free");
    expect(status.isPremiumUnlocked).toBe(false);
  });
});

describe("isPremiumUnlocked", () => {
  it("returns false for free status", async () => {
    expect(await isPremiumUnlocked()).toBe(false);
  });
});
