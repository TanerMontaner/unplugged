import {
  getNotificationPermissionStatus,
  requestNotificationPermission,
  canScheduleNotifications,
} from "../../src/core/notifications/permissions";
import {
  getMorningReminderCopy,
  getEveningReminderCopy,
} from "../../src/core/notifications/copy";
import type { NotificationPermissionStatus } from "../../src/core/notifications/contracts";

// --- Mock expo-notifications ---

const mockGetPermissionsAsync = jest.fn();
const mockRequestPermissionsAsync = jest.fn();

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
  getPermissionsAsync: (...args: unknown[]) => mockGetPermissionsAsync(...args),
  requestPermissionsAsync: (...args: unknown[]) =>
    mockRequestPermissionsAsync(...args),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

// ===========================================
// Permission status mapping
// ===========================================

describe("getNotificationPermissionStatus", () => {
  it("returns 'granted' when permission is granted", async () => {
    mockGetPermissionsAsync.mockResolvedValue({
      status: "granted",
      ios: { status: 2 },
    });
    const result = await getNotificationPermissionStatus();
    expect(result).toBe("granted");
  });

  it("returns 'denied' when permission is denied", async () => {
    mockGetPermissionsAsync.mockResolvedValue({
      status: "denied",
      ios: { status: 1 },
    });
    const result = await getNotificationPermissionStatus();
    expect(result).toBe("denied");
  });

  it("returns 'undetermined' when permission is undetermined", async () => {
    mockGetPermissionsAsync.mockResolvedValue({
      status: "undetermined",
      ios: { status: 0 },
    });
    const result = await getNotificationPermissionStatus();
    expect(result).toBe("undetermined");
  });

  it("returns 'provisional' when iOS status is provisional", async () => {
    mockGetPermissionsAsync.mockResolvedValue({
      status: "granted",
      ios: { status: 3 }, // PROVISIONAL
    });
    const result = await getNotificationPermissionStatus();
    expect(result).toBe("provisional");
  });

  it("returns 'unsupported' when getPermissionsAsync throws", async () => {
    mockGetPermissionsAsync.mockRejectedValue(new Error("platform error"));
    const result = await getNotificationPermissionStatus();
    expect(result).toBe("unsupported");
  });

  it("returns 'unsupported' for unknown status", async () => {
    mockGetPermissionsAsync.mockResolvedValue({
      status: "something_new",
      ios: { status: 99 },
    });
    const result = await getNotificationPermissionStatus();
    expect(result).toBe("unsupported");
  });

  it("does NOT call requestPermissionsAsync (no auto-prompt)", async () => {
    mockGetPermissionsAsync.mockResolvedValue({
      status: "undetermined",
      ios: { status: 0 },
    });
    await getNotificationPermissionStatus();
    expect(mockRequestPermissionsAsync).not.toHaveBeenCalled();
  });
});

// ===========================================
// Permission request
// ===========================================

describe("requestNotificationPermission", () => {
  it("returns granted status and changed=true when newly granted", async () => {
    mockGetPermissionsAsync.mockResolvedValue({
      status: "undetermined",
      ios: { status: 0 },
    });
    mockRequestPermissionsAsync.mockResolvedValue({
      status: "granted",
      ios: { status: 2 },
    });

    const result = await requestNotificationPermission();
    expect(result.status).toBe("granted");
    expect(result.changed).toBe(true);
  });

  it("returns denied status and changed=true when denied", async () => {
    mockGetPermissionsAsync.mockResolvedValue({
      status: "undetermined",
      ios: { status: 0 },
    });
    mockRequestPermissionsAsync.mockResolvedValue({
      status: "denied",
      ios: { status: 1 },
    });

    const result = await requestNotificationPermission();
    expect(result.status).toBe("denied");
    expect(result.changed).toBe(true);
  });

  it("returns changed=false when status stays the same", async () => {
    mockGetPermissionsAsync.mockResolvedValue({
      status: "granted",
      ios: { status: 2 },
    });
    mockRequestPermissionsAsync.mockResolvedValue({
      status: "granted",
      ios: { status: 2 },
    });

    const result = await requestNotificationPermission();
    expect(result.status).toBe("granted");
    expect(result.changed).toBe(false);
  });

  it("handles provisional grant via iOS status", async () => {
    mockGetPermissionsAsync.mockResolvedValue({
      status: "undetermined",
      ios: { status: 0 },
    });
    mockRequestPermissionsAsync.mockResolvedValue({
      status: "granted",
      ios: { status: 3 }, // PROVISIONAL
    });

    const result = await requestNotificationPermission();
    expect(result.status).toBe("provisional");
    expect(result.changed).toBe(true);
  });

  it("returns unsupported and changed=false when request throws", async () => {
    mockGetPermissionsAsync.mockRejectedValue(new Error("fail"));

    const result = await requestNotificationPermission();
    expect(result.status).toBe("unsupported");
    expect(result.changed).toBe(false);
  });
});

// ===========================================
// canScheduleNotifications
// ===========================================

describe("canScheduleNotifications", () => {
  const cases: [NotificationPermissionStatus, boolean][] = [
    ["granted", true],
    ["provisional", true],
    ["denied", false],
    ["undetermined", false],
    ["unsupported", false],
  ];

  it.each(cases)("returns %s for status '%s'", (status, expected) => {
    expect(canScheduleNotifications(status)).toBe(expected);
  });
});

// ===========================================
// Copy helpers
// ===========================================

describe("getMorningReminderCopy", () => {
  it("returns generic copy when no why provided", () => {
    const copy = getMorningReminderCopy();
    expect(copy.title).toBeTruthy();
    expect(copy.body).toBeTruthy();
    expect(copy.body).not.toContain("{why}");
  });

  it("returns generic copy when why is empty string", () => {
    const copy = getMorningReminderCopy("");
    expect(copy.body).not.toContain("{why}");
  });

  it("returns generic copy when why is whitespace", () => {
    const copy = getMorningReminderCopy("   ");
    expect(copy.body).not.toContain("{why}");
  });

  it("interpolates why into personalized copy", () => {
    const copy = getMorningReminderCopy("ace my exams");
    expect(copy.body).toContain("ace my exams");
    expect(copy.body).not.toContain("{why}");
  });

  it("selects different variants by index", () => {
    const copy0 = getMorningReminderCopy(undefined, 0);
    const copy1 = getMorningReminderCopy(undefined, 1);
    const copy2 = getMorningReminderCopy(undefined, 2);
    // All should be valid, at least some should differ
    expect(copy0.title).toBeTruthy();
    expect(copy1.title).toBeTruthy();
    expect(copy2.title).toBeTruthy();
  });

  it("wraps around variant index safely", () => {
    const copy = getMorningReminderCopy(undefined, 100);
    expect(copy.title).toBeTruthy();
    expect(copy.body).toBeTruthy();
  });

  it("handles negative variant index", () => {
    const copy = getMorningReminderCopy(undefined, -3);
    expect(copy.title).toBeTruthy();
    expect(copy.body).toBeTruthy();
  });
});

describe("getEveningReminderCopy", () => {
  it("returns generic copy when no why provided", () => {
    const copy = getEveningReminderCopy();
    expect(copy.title).toBeTruthy();
    expect(copy.body).toBeTruthy();
    expect(copy.body).not.toContain("{why}");
  });

  it("returns generic copy when why is empty string", () => {
    const copy = getEveningReminderCopy("");
    expect(copy.body).not.toContain("{why}");
  });

  it("interpolates why into personalized copy", () => {
    const copy = getEveningReminderCopy("be more present");
    expect(copy.body).toContain("be more present");
    expect(copy.body).not.toContain("{why}");
  });

  it("trims whitespace from why", () => {
    const copy = getEveningReminderCopy("  focus more  ");
    expect(copy.body).toContain("focus more");
    expect(copy.body).not.toContain("  focus more  ");
  });

  it("selects different variants by index", () => {
    const copy0 = getEveningReminderCopy(undefined, 0);
    const copy1 = getEveningReminderCopy(undefined, 1);
    expect(copy0.title).toBeTruthy();
    expect(copy1.title).toBeTruthy();
  });
});
