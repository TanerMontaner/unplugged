/**
 * Integration tests for the pledge + check-in action layers.
 * Tests the full flow: action → streak machine → storage.
 */
import {
  takePledgeAction,
  getTodayPledgeViewModel,
} from "../../src/features/pledge/pledgeActions";
import {
  submitCheckinAction,
  getCheckinEligibilityForToday,
} from "../../src/features/pledge/checkinActions";
import { createInitialStreak } from "../../src/features/pledge/streakMachine";
import { getItem, setItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import type { StreakState, NotificationPreferences } from "../../src/types";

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

describe("checkin action", () => {
  // Helper: set up notification prefs with evening reminder
  async function setupReminder(time: string = "20:00") {
    const prefs: NotificationPreferences = {
      eveningReminderTime: time,
      enabled: true,
    };
    await setItem(STORAGE_KEYS.NOTIFICATION_PREFS, prefs);
  }

  it("yes flow increments streak", async () => {
    await setupReminder("20:00");
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    const result = await submitCheckinAction({
      answer: "yes",
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T20:30:00Z",
      now: new Date(2026, 2, 15, 20, 30),
    });

    expect(result.outcome).toBe("success");
    expect(result.updatedState!.streakCount).toBe(1);
    expect(result.updatedState!.todayStatus).toBe("checked_yes");
  });

  it("no flow resets streak", async () => {
    await setupReminder("20:00");

    // Build a streak first: pledge + yes check-in for day 1
    await takePledgeAction({
      currentLocalDate: "2026-03-14",
      currentISO: "2026-03-14T08:00:00Z",
    });
    await submitCheckinAction({
      answer: "yes",
      currentLocalDate: "2026-03-14",
      currentISO: "2026-03-14T20:30:00Z",
      now: new Date(2026, 2, 14, 20, 30),
    });

    // Day 2: pledge + no check-in
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });
    const result = await submitCheckinAction({
      answer: "no",
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T20:30:00Z",
      now: new Date(2026, 2, 15, 20, 30),
    });

    expect(result.outcome).toBe("success");
    expect(result.updatedState!.streakCount).toBe(0);
  });

  it("blocks check-in without pledge", async () => {
    await setupReminder("20:00");

    const result = await submitCheckinAction({
      answer: "yes",
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T20:30:00Z",
      now: new Date(2026, 2, 15, 20, 30),
    });

    expect(result.outcome).toBe("blocked");
    expect(result.reasonCode).toBe("not_pledged");
  });

  it("blocks check-in before evening window", async () => {
    await setupReminder("20:00");
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    const result = await submitCheckinAction({
      answer: "yes",
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T14:00:00Z",
      now: new Date(2026, 2, 15, 14, 0), // 2pm — before 8pm window
    });

    expect(result.outcome).toBe("blocked");
    expect(result.reasonCode).toBe("before_window");
  });

  it("blocks duplicate check-in", async () => {
    await setupReminder("20:00");
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    await submitCheckinAction({
      answer: "yes",
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T20:30:00Z",
      now: new Date(2026, 2, 15, 20, 30),
    });

    const result = await submitCheckinAction({
      answer: "yes",
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T21:00:00Z",
      now: new Date(2026, 2, 15, 21, 0),
    });

    expect(result.outcome).toBe("blocked");
    expect(result.reasonCode).toBe("already_checked_in");
  });

  it("stores trigger categories on no path", async () => {
    await setupReminder("20:00");
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    const result = await submitCheckinAction({
      answer: "no",
      triggers: ["social_media", "boredom"],
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T20:30:00Z",
      now: new Date(2026, 2, 15, 20, 30),
    });

    expect(result.outcome).toBe("success");
    expect(result.updatedState!.todayStatus).toBe("checked_no");
  });

  it("handles missing initial state gracefully", async () => {
    // No prefs, no streak state — should still return a structured result
    const result = await submitCheckinAction({
      answer: "yes",
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T20:30:00Z",
      now: new Date(2026, 2, 15, 20, 30),
    });

    expect(result.outcome).toBe("blocked");
    expect(result.reasonCode).toBeDefined();
  });

  it("persists updated streak state after yes", async () => {
    await setupReminder("20:00");
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    await submitCheckinAction({
      answer: "yes",
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T20:30:00Z",
      now: new Date(2026, 2, 15, 20, 30),
    });

    const loaded = await getItem<StreakState>(
      STORAGE_KEYS.STREAK_STATE,
      createInitialStreak(),
    );
    expect(loaded.streakCount).toBe(1);
    expect(loaded.todayStatus).toBe("checked_yes");
    expect(loaded.lastCheckinLocalDate).toBe("2026-03-15");
  });

  it("returns structured result with metadata on yes", async () => {
    await setupReminder("20:00");
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    const result = await submitCheckinAction({
      answer: "yes",
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T20:30:00Z",
      now: new Date(2026, 2, 15, 20, 30),
    });

    expect(result.outcome).toBe("success");
    expect(result.updatedState).toBeDefined();
    expect(result.updatedState!.streakCount).toBe(1);
    expect(result.updatedState!.todayStatus).toBe("checked_yes");
    expect(result.milestoneReached).toBeUndefined();
  });

  it("detects milestone on 7-day streak", async () => {
    await setupReminder("20:00");

    // Build 6-day streak
    for (let day = 8; day <= 13; day++) {
      const dateKey = `2026-03-${day.toString().padStart(2, "0")}`;
      await takePledgeAction({
        currentLocalDate: dateKey,
        currentISO: `${dateKey}T08:00:00Z`,
      });
      await submitCheckinAction({
        answer: "yes",
        currentLocalDate: dateKey,
        currentISO: `${dateKey}T20:30:00Z`,
        now: new Date(2026, 2, day, 20, 30),
      });
    }

    // Day 7
    await takePledgeAction({
      currentLocalDate: "2026-03-14",
      currentISO: "2026-03-14T08:00:00Z",
    });
    const result = await submitCheckinAction({
      answer: "yes",
      currentLocalDate: "2026-03-14",
      currentISO: "2026-03-14T20:30:00Z",
      now: new Date(2026, 2, 14, 20, 30),
    });

    expect(result.outcome).toBe("success");
    expect(result.updatedState!.streakCount).toBe(7);
    expect(result.milestoneReached).toBe(7);
  });
});

describe("getCheckinEligibilityForToday", () => {
  async function setupReminder(time: string = "20:00") {
    const prefs: NotificationPreferences = {
      eveningReminderTime: time,
      enabled: true,
    };
    await setItem(STORAGE_KEYS.NOTIFICATION_PREFS, prefs);
  }

  it("returns not_pledged when no pledge today", async () => {
    await setupReminder();
    const result = await getCheckinEligibilityForToday({
      currentLocalDate: "2026-03-15",
      now: new Date(2026, 2, 15, 20, 30),
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("not_pledged");
  });

  it("returns within_window when eligible", async () => {
    await setupReminder("20:00");
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    const result = await getCheckinEligibilityForToday({
      currentLocalDate: "2026-03-15",
      now: new Date(2026, 2, 15, 20, 30),
    });

    expect(result.allowed).toBe(true);
  });

  it("returns before_window when too early", async () => {
    await setupReminder("20:00");
    await takePledgeAction({
      currentLocalDate: "2026-03-15",
      currentISO: "2026-03-15T08:00:00Z",
    });

    const result = await getCheckinEligibilityForToday({
      currentLocalDate: "2026-03-15",
      now: new Date(2026, 2, 15, 14, 0),
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("before_window");
  });
});
