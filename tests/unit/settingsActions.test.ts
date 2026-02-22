/**
 * Settings action layer tests.
 * Validates consent toggle, reminder updates, name updates, and local data deletion.
 */
import {
  getSettingsViewModel,
  toggleAnalyticsConsent,
  updateReminderTimes,
  updateFirstName,
  deleteLocalAppData,
} from "../../src/features/settings/actions";

// Mock AsyncStorage
const mockStorage: Record<string, string> = {};
jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn((key: string) =>
    Promise.resolve(mockStorage[key] ?? null),
  ),
  setItem: jest.fn((key: string, value: string) => {
    mockStorage[key] = value;
    return Promise.resolve();
  }),
  removeItem: jest.fn((key: string) => {
    delete mockStorage[key];
    return Promise.resolve();
  }),
  getAllKeys: jest.fn(() => Promise.resolve(Object.keys(mockStorage))),
  multiRemove: jest.fn((keys: string[]) => {
    keys.forEach((k) => delete mockStorage[k]);
    return Promise.resolve();
  }),
}));

// Mock notifications
jest.mock("expo-notifications", () => ({
  getPermissionsAsync: jest.fn(() =>
    Promise.resolve({ status: "granted" }),
  ),
  requestPermissionsAsync: jest.fn(() =>
    Promise.resolve({ status: "granted" }),
  ),
  scheduleNotificationAsync: jest.fn(() =>
    Promise.resolve("mock-notif-id"),
  ),
  cancelScheduledNotificationAsync: jest.fn(() => Promise.resolve()),
  PermissionStatus: { GRANTED: "granted", DENIED: "denied", UNDETERMINED: "undetermined" },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DAILY: "daily" },
}));

beforeEach(() => {
  Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
});

describe("settings actions", () => {
  describe("getSettingsViewModel", () => {
    it("returns defaults when no data stored", async () => {
      const vm = await getSettingsViewModel();
      expect(vm.firstName).toBeUndefined();
      expect(vm.whyPrimary).toBeUndefined();
      expect(vm.morningReminderTime).toBe("08:00");
      expect(vm.eveningReminderTime).toBe("20:00");
      expect(vm.analyticsOptIn).toBe(true); // default consent
      expect(vm.appVersion).toBe("1.0.0");
    });

    it("reads stored profile data", async () => {
      mockStorage["@unplugged/user_profile"] = JSON.stringify({
        firstName: "Taner",
        whyPrimary: "Focus more",
      });
      const vm = await getSettingsViewModel();
      expect(vm.firstName).toBe("Taner");
      expect(vm.whyPrimary).toBe("Focus more");
    });
  });

  describe("toggleAnalyticsConsent", () => {
    it("enables consent and persists", async () => {
      const result = await toggleAnalyticsConsent(true);
      expect(result.success).toBe(true);
      expect(result.enabled).toBe(true);
    });

    it("disables consent and clears analytics queue", async () => {
      // Seed analytics queue
      mockStorage["@unplugged/analytics_queue"] = JSON.stringify([
        { id: "evt_1", status: "queued" },
      ]);

      const result = await toggleAnalyticsConsent(false);
      expect(result.success).toBe(true);
      expect(result.enabled).toBe(false);

      // Queue should be cleared
      const queue = JSON.parse(mockStorage["@unplugged/analytics_queue"]);
      expect(queue).toEqual([]);
    });
  });

  describe("updateReminderTimes", () => {
    it("saves preferences and schedules", async () => {
      const result = await updateReminderTimes({
        morningTime: "07:00",
        eveningTime: "21:00",
        morningEnabled: true,
        eveningEnabled: true,
      });
      expect(result.success).toBe(true);
    });

    it("cancels when all disabled", async () => {
      const result = await updateReminderTimes({
        morningTime: "08:00",
        eveningTime: "20:00",
        morningEnabled: false,
        eveningEnabled: false,
      });
      expect(result.success).toBe(true);
      expect(result.scheduled).toBe(false);
    });
  });

  describe("updateFirstName", () => {
    it("saves trimmed name to profile", async () => {
      mockStorage["@unplugged/user_profile"] = JSON.stringify({
        anonymousId: "anon_123",
      });
      await updateFirstName("  Taner  ");
      const profile = JSON.parse(mockStorage["@unplugged/user_profile"]);
      expect(profile.firstName).toBe("Taner");
      expect(profile.anonymousId).toBe("anon_123"); // preserved
    });
  });

  describe("deleteLocalAppData", () => {
    it("clears all storage and returns honest message", async () => {
      mockStorage["@unplugged/user_profile"] = JSON.stringify({ firstName: "Test" });
      mockStorage["@unplugged/streak_state"] = JSON.stringify({ streakCount: 5 });

      const result = await deleteLocalAppData();
      expect(result.success).toBe(true);
      expect(result.message).toContain("local data has been deleted");
      expect(result.message).toContain("cannot be recalled");
    });
  });
});
