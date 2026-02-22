/**
 * Integration tests for the pledge action layer.
 * Tests the full flow: action → streak machine → storage.
 */
import {
  takePledgeAction,
  getTodayPledgeViewModel,
} from "../../src/features/pledge/pledgeActions";
import { createInitialStreak } from "../../src/features/pledge/streakMachine";
import { getItem, setItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import type { StreakState } from "../../src/types";

// Mock AsyncStorage
jest.mock("@react-native-async-storage/async-storage", () => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => Promise.resolve(store[key] ?? null)),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
      return Promise.resolve();
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
      return Promise.resolve();
    }),
    getAllKeys: jest.fn(() => Promise.resolve(Object.keys(store))),
    multiRemove: jest.fn((keys: string[]) => {
      for (const k of keys) delete store[k];
      return Promise.resolve();
    }),
    clear: jest.fn(() => {
      store = {};
      return Promise.resolve();
    }),
    __resetStore: () => {
      store = {};
    },
  };
});

// Mock expo-haptics
jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: "Light", Medium: "Medium", Heavy: "Heavy" },
  NotificationFeedbackType: { Success: "Success", Error: "Error", Warning: "Warning" },
}));

const AsyncStorage = require("@react-native-async-storage/async-storage");

beforeEach(() => {
  AsyncStorage.__resetStore();
  jest.clearAllMocks();
});

describe("pledge action", () => {
  it("takes pledge, persists, updates streak state", async () => {
    const result = await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    expect(result.outcome).toBe("pledge_taken");
    expect(result.pledgeText).toBeDefined();
    expect(typeof result.pledgeText).toBe("string");

    // Verify persisted
    const loaded = await getItem<StreakState>(
      STORAGE_KEYS.STREAK_STATE,
      createInitialStreak(),
    );
    expect(loaded.todayStatus).toBe("pledged");
    expect(loaded.lastPledgeLocalDate).toBe("2026-03-15");
  });

  it("blocks duplicate pledge on same day", async () => {
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    const result = await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T09:00:00Z",
    });

    expect(result.outcome).toBe("already_pledged");
  });

  it("allows pledge on a new day", async () => {
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    const result = await takePledgeAction({
      currentLocalDate: "2026-03-16",
      currentISO: "2026-03-16T08:00:00Z",
    });

    expect(result.outcome).toBe("pledge_taken");
  });

  it("handles missing initial state (bootstraps defaults)", async () => {
    // No pre-existing state in storage
    const result = await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    expect(result.outcome).toBe("pledge_taken");

    const loaded = await getItem<StreakState>(
      STORAGE_KEYS.STREAK_STATE,
      createInitialStreak(),
    );
    expect(loaded.streakCount).toBe(0);
    expect(loaded.todayStatus).toBe("pledged");
  });

  it("persisted state survives reload", async () => {
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    // Simulate app reload by reading storage directly
    const loaded = await getItem<StreakState>(
      STORAGE_KEYS.STREAK_STATE,
      createInitialStreak(),
    );

    expect(loaded.todayStatus).toBe("pledged");
    expect(loaded.lastPledgeLocalDate).toBe("2026-03-15");
  });

  it("returns pledge text in the result", async () => {
    const result = await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    expect(result.pledgeText).toBeTruthy();
    expect(result.pledgeText!.length).toBeGreaterThan(0);
  });
});

describe("getTodayPledgeViewModel", () => {
  it("returns unpledged state when no pledge taken", async () => {
    const vm = await getTodayPledgeViewModel("2026-03-15");

    expect(vm.todayStatus).toBe("unpledged");
    expect(vm.streakCount).toBe(0);
  });

  it("returns pledged state after pledge taken", async () => {
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    const vm = await getTodayPledgeViewModel("2026-03-15");

    expect(vm.todayStatus).toBe("pledged");
    expect(vm.pledgeText).toBeTruthy();
  });
});
