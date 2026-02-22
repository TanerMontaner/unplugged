import {
  scheduleDailyReminders,
  rescheduleDailyReminders,
  cancelDailyReminders,
  getScheduledReminderMetadata,
} from "../../src/core/notifications/scheduler";
import type { ReminderPreferences } from "../../src/core/notifications/contracts";

// --- Mock expo-notifications ---

const mockScheduleNotificationAsync = jest.fn();
const mockCancelScheduledNotificationAsync = jest.fn();

jest.mock("expo-notifications", () => ({
  PermissionStatus: {
    GRANTED: "granted",
    DENIED: "denied",
    UNDETERMINED: "undetermined",
  },
  IosAuthorizationStatus: {
    NOT_DETERMINED: 0,
    DENIED: 1,
    AUTHORIZED: 2,
    PROVISIONAL: 3,
    EPHEMERAL: 4,
  },
  SchedulableTriggerInputTypes: {
    DAILY: "daily",
  },
  getPermissionsAsync: jest.fn().mockResolvedValue({
    status: "granted",
    ios: { status: 2 },
  }),
  requestPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: (...args: unknown[]) =>
    mockScheduleNotificationAsync(...args),
  cancelScheduledNotificationAsync: (...args: unknown[]) =>
    mockCancelScheduledNotificationAsync(...args),
}));

// --- Mock AsyncStorage ---

const mockStorage: Record<string, string> = {};

jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: {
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
  },
}));

function clearMockStorage() {
  Object.keys(mockStorage).forEach((key) => delete mockStorage[key]);
}

const defaultPrefs: ReminderPreferences = {
  morningTime: "08:00",
  eveningTime: "20:00",
  morningEnabled: true,
  eveningEnabled: true,
};

let idCounter = 0;

beforeEach(() => {
  jest.clearAllMocks();
  clearMockStorage();
  idCounter = 0;
  mockScheduleNotificationAsync.mockImplementation(() => {
    idCounter++;
    return Promise.resolve(`notif-${idCounter}`);
  });
  mockCancelScheduledNotificationAsync.mockResolvedValue(undefined);
});

// ===========================================
// Schedule success path
// ===========================================

describe("scheduleDailyReminders", () => {
  it("schedules morning and evening notifications", async () => {
    const result = await scheduleDailyReminders(defaultPrefs, "granted");
    expect(result).toBe(true);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(2);

    // Check morning call
    const morningCall = mockScheduleNotificationAsync.mock.calls[0][0];
    expect(morningCall.trigger.hour).toBe(8);
    expect(morningCall.trigger.minute).toBe(0);
    expect(morningCall.content.data.type).toBe("morning_reminder");

    // Check evening call
    const eveningCall = mockScheduleNotificationAsync.mock.calls[1][0];
    expect(eveningCall.trigger.hour).toBe(20);
    expect(eveningCall.trigger.minute).toBe(0);
    expect(eveningCall.content.data.type).toBe("evening_reminder");
  });

  it("schedules only morning when evening is disabled", async () => {
    const prefs: ReminderPreferences = {
      ...defaultPrefs,
      eveningEnabled: false,
    };
    const result = await scheduleDailyReminders(prefs, "granted");
    expect(result).toBe(true);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(1);
    expect(
      mockScheduleNotificationAsync.mock.calls[0][0].content.data.type,
    ).toBe("morning_reminder");
  });

  it("schedules only evening when morning is disabled", async () => {
    const prefs: ReminderPreferences = {
      ...defaultPrefs,
      morningEnabled: false,
    };
    const result = await scheduleDailyReminders(prefs, "granted");
    expect(result).toBe(true);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(1);
    expect(
      mockScheduleNotificationAsync.mock.calls[0][0].content.data.type,
    ).toBe("evening_reminder");
  });

  it("stores notification IDs in metadata", async () => {
    await scheduleDailyReminders(defaultPrefs, "granted");
    const meta = await getScheduledReminderMetadata();
    expect(meta.morningNotificationId).toBe("notif-1");
    expect(meta.eveningNotificationId).toBe("notif-2");
    expect(meta.scheduledAt).toBeTruthy();
    expect(meta.preferences).toEqual(defaultPrefs);
  });

  it("includes personalized why in notification copy", async () => {
    const prefs: ReminderPreferences = {
      ...defaultPrefs,
      whyShort: "be more present",
    };
    await scheduleDailyReminders(prefs, "granted");
    const morningBody =
      mockScheduleNotificationAsync.mock.calls[0][0].content.body;
    const eveningBody =
      mockScheduleNotificationAsync.mock.calls[1][0].content.body;
    expect(morningBody).toContain("be more present");
    expect(eveningBody).toContain("be more present");
  });

  it("parses non-default times correctly", async () => {
    const prefs: ReminderPreferences = {
      ...defaultPrefs,
      morningTime: "06:30",
      eveningTime: "21:45",
    };
    await scheduleDailyReminders(prefs, "granted");
    expect(mockScheduleNotificationAsync.mock.calls[0][0].trigger.hour).toBe(6);
    expect(mockScheduleNotificationAsync.mock.calls[0][0].trigger.minute).toBe(
      30,
    );
    expect(mockScheduleNotificationAsync.mock.calls[1][0].trigger.hour).toBe(
      21,
    );
    expect(mockScheduleNotificationAsync.mock.calls[1][0].trigger.minute).toBe(
      45,
    );
  });
});

// ===========================================
// Schedule blocked when permission not allowed
// ===========================================

describe("scheduleDailyReminders — permission blocked", () => {
  it("returns false when permission is denied", async () => {
    const result = await scheduleDailyReminders(defaultPrefs, "denied");
    expect(result).toBe(false);
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it("returns false when permission is undetermined", async () => {
    const result = await scheduleDailyReminders(defaultPrefs, "undetermined");
    expect(result).toBe(false);
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it("returns false when permission is unsupported", async () => {
    const result = await scheduleDailyReminders(defaultPrefs, "unsupported");
    expect(result).toBe(false);
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it("allows scheduling when permission is provisional", async () => {
    const result = await scheduleDailyReminders(defaultPrefs, "provisional");
    expect(result).toBe(true);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(2);
  });
});

// ===========================================
// Idempotent schedule behavior
// ===========================================

describe("scheduleDailyReminders — idempotency", () => {
  it("is a no-op when called again with same preferences", async () => {
    await scheduleDailyReminders(defaultPrefs, "granted");
    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(2);

    mockScheduleNotificationAsync.mockClear();
    const result = await scheduleDailyReminders(defaultPrefs, "granted");
    expect(result).toBe(false);
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it("reschedules when preferences change", async () => {
    await scheduleDailyReminders(defaultPrefs, "granted");
    mockScheduleNotificationAsync.mockClear();

    const newPrefs: ReminderPreferences = {
      ...defaultPrefs,
      morningTime: "07:00",
    };
    const result = await scheduleDailyReminders(newPrefs, "granted");
    expect(result).toBe(true);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(2);
  });

  it("reschedules when whyShort changes", async () => {
    const prefsWithWhy: ReminderPreferences = {
      ...defaultPrefs,
      whyShort: "focus more",
    };
    await scheduleDailyReminders(prefsWithWhy, "granted");
    mockScheduleNotificationAsync.mockClear();

    const newPrefs: ReminderPreferences = {
      ...defaultPrefs,
      whyShort: "sleep better",
    };
    const result = await scheduleDailyReminders(newPrefs, "granted");
    expect(result).toBe(true);
  });

  it("cancels old notifications before scheduling new ones", async () => {
    await scheduleDailyReminders(defaultPrefs, "granted");

    const newPrefs: ReminderPreferences = {
      ...defaultPrefs,
      morningTime: "07:00",
    };
    await scheduleDailyReminders(newPrefs, "granted");

    expect(mockCancelScheduledNotificationAsync).toHaveBeenCalledWith(
      "notif-1",
    );
    expect(mockCancelScheduledNotificationAsync).toHaveBeenCalledWith(
      "notif-2",
    );
  });
});

// ===========================================
// Reschedule
// ===========================================

describe("rescheduleDailyReminders", () => {
  it("cancels old IDs and stores new IDs", async () => {
    await scheduleDailyReminders(defaultPrefs, "granted");

    const newPrefs: ReminderPreferences = {
      ...defaultPrefs,
      morningTime: "06:00",
      eveningTime: "22:00",
    };
    mockScheduleNotificationAsync.mockClear();
    mockCancelScheduledNotificationAsync.mockClear();

    const result = await rescheduleDailyReminders(newPrefs, "granted");
    expect(result).toBe(true);

    // Old IDs cancelled
    expect(mockCancelScheduledNotificationAsync).toHaveBeenCalledWith(
      "notif-1",
    );
    expect(mockCancelScheduledNotificationAsync).toHaveBeenCalledWith(
      "notif-2",
    );

    // New IDs stored
    const meta = await getScheduledReminderMetadata();
    expect(meta.morningNotificationId).toBe("notif-3");
    expect(meta.eveningNotificationId).toBe("notif-4");
    expect(meta.preferences.morningTime).toBe("06:00");
  });

  it("returns false when permission denied on reschedule", async () => {
    await scheduleDailyReminders(defaultPrefs, "granted");
    mockScheduleNotificationAsync.mockClear();

    const result = await rescheduleDailyReminders(defaultPrefs, "denied");
    expect(result).toBe(false);
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });
});

// ===========================================
// Cancel
// ===========================================

describe("cancelDailyReminders", () => {
  it("cancels scheduled notifications and clears metadata", async () => {
    await scheduleDailyReminders(defaultPrefs, "granted");

    await cancelDailyReminders();

    expect(mockCancelScheduledNotificationAsync).toHaveBeenCalledWith(
      "notif-1",
    );
    expect(mockCancelScheduledNotificationAsync).toHaveBeenCalledWith(
      "notif-2",
    );

    // Metadata cleared
    const meta = await getScheduledReminderMetadata();
    expect(meta.morningNotificationId).toBeUndefined();
    expect(meta.eveningNotificationId).toBeUndefined();
    expect(meta.scheduledAt).toBe("");
  });

  it("handles cancel when no notifications are scheduled", async () => {
    // Should not throw
    await cancelDailyReminders();
    expect(mockCancelScheduledNotificationAsync).not.toHaveBeenCalled();
  });

  it("handles cancel when only morning was scheduled", async () => {
    const prefs: ReminderPreferences = {
      ...defaultPrefs,
      eveningEnabled: false,
    };
    await scheduleDailyReminders(prefs, "granted");
    await cancelDailyReminders();

    expect(mockCancelScheduledNotificationAsync).toHaveBeenCalledWith(
      "notif-1",
    );
    expect(mockCancelScheduledNotificationAsync).toHaveBeenCalledTimes(1);
  });
});

// ===========================================
// Metadata
// ===========================================

describe("getScheduledReminderMetadata", () => {
  it("returns empty metadata when nothing is scheduled", async () => {
    const meta = await getScheduledReminderMetadata();
    expect(meta.morningNotificationId).toBeUndefined();
    expect(meta.eveningNotificationId).toBeUndefined();
    expect(meta.scheduledAt).toBe("");
  });

  it("returns stored metadata after scheduling", async () => {
    await scheduleDailyReminders(defaultPrefs, "granted");
    const meta = await getScheduledReminderMetadata();
    expect(meta.morningNotificationId).toBe("notif-1");
    expect(meta.eveningNotificationId).toBe("notif-2");
    expect(meta.preferences).toEqual(defaultPrefs);
  });
});
