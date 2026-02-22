import {
  parseNotificationPayload,
  resolveNotificationRoute,
} from "../../src/core/notifications/handlers";
import {
  routeForNotificationType,
  ROUTES,
} from "../../src/core/navigation/routes";
import type * as Notifications from "expo-notifications";

// --- Mock expo-notifications ---

jest.mock("expo-notifications", () => ({
  addNotificationResponseReceivedListener: jest.fn(() => ({
    remove: jest.fn(),
  })),
  getLastNotificationResponseAsync: jest.fn().mockResolvedValue(null),
}));

// --- Mock expo-router ---

jest.mock("expo-router", () => ({
  router: {
    push: jest.fn(),
  },
  Stack: jest.fn(),
}));

// ===========================================
// Route mapping
// ===========================================

describe("routeForNotificationType", () => {
  it("maps morning_reminder to home route", () => {
    expect(routeForNotificationType("morning_reminder")).toBe(ROUTES.HOME);
  });

  it("maps evening_reminder to checkin route", () => {
    expect(routeForNotificationType("evening_reminder")).toBe(ROUTES.CHECKIN);
  });

  it("falls back to home for unknown type", () => {
    expect(routeForNotificationType("unknown_type")).toBe(ROUTES.HOME);
  });

  it("falls back to home for undefined type", () => {
    expect(routeForNotificationType(undefined)).toBe(ROUTES.HOME);
  });

  it("falls back to home for empty string", () => {
    expect(routeForNotificationType("")).toBe(ROUTES.HOME);
  });
});

// ===========================================
// ROUTES constants
// ===========================================

describe("ROUTES", () => {
  it("has expected route values", () => {
    expect(ROUTES.HOME).toBe("/");
    expect(ROUTES.CHECKIN).toBe("/checkin");
    expect(ROUTES.PAYWALL).toBe("/paywall");
    expect(ROUTES.WIDGETS_UNLOCK).toBe("/paywall/widgets");
  });
});

// ===========================================
// Payload parsing
// ===========================================

function makeResponse(
  data?: Record<string, unknown>,
): Notifications.NotificationResponse {
  return {
    notification: {
      request: {
        content: {
          data: data ?? {},
          title: null,
          subtitle: null,
          body: null,
          badge: null,
          sound: null,
          launchImageName: null,
          attachments: [],
        },
        identifier: "test-id",
        trigger: { type: "push" as const, remoteMessage: {} },
      },
      date: Date.now(),
    },
    actionIdentifier: "default",
  } as unknown as Notifications.NotificationResponse;
}

describe("parseNotificationPayload", () => {
  it("extracts morning_reminder type", () => {
    const response = makeResponse({ type: "morning_reminder" });
    expect(parseNotificationPayload(response)).toBe("morning_reminder");
  });

  it("extracts evening_reminder type", () => {
    const response = makeResponse({ type: "evening_reminder" });
    expect(parseNotificationPayload(response)).toBe("evening_reminder");
  });

  it("returns undefined when data is empty", () => {
    const response = makeResponse({});
    expect(parseNotificationPayload(response)).toBeUndefined();
  });

  it("returns undefined when data is missing", () => {
    const response = makeResponse(undefined);
    expect(parseNotificationPayload(response)).toBeUndefined();
  });

  it("returns undefined for malformed response", () => {
    const response = {} as Notifications.NotificationResponse;
    expect(parseNotificationPayload(response)).toBeUndefined();
  });

  it("returns undefined when nested properties are null", () => {
    const response = {
      notification: null,
    } as unknown as Notifications.NotificationResponse;
    expect(parseNotificationPayload(response)).toBeUndefined();
  });
});

// ===========================================
// Route resolution
// ===========================================

describe("resolveNotificationRoute", () => {
  it("resolves morning reminder to home", () => {
    const response = makeResponse({ type: "morning_reminder" });
    expect(resolveNotificationRoute(response)).toBe(ROUTES.HOME);
  });

  it("resolves evening reminder to checkin", () => {
    const response = makeResponse({ type: "evening_reminder" });
    expect(resolveNotificationRoute(response)).toBe(ROUTES.CHECKIN);
  });

  it("resolves unknown payload to home (fallback)", () => {
    const response = makeResponse({ type: "something_else" });
    expect(resolveNotificationRoute(response)).toBe(ROUTES.HOME);
  });

  it("resolves missing payload to home (fallback)", () => {
    const response = makeResponse({});
    expect(resolveNotificationRoute(response)).toBe(ROUTES.HOME);
  });

  it("resolves malformed response to home (fallback)", () => {
    const response = {} as Notifications.NotificationResponse;
    expect(resolveNotificationRoute(response)).toBe(ROUTES.HOME);
  });
});
