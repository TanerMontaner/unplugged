/**
 * Analytics tracker tests.
 * Validates consent gating, metadata attachment, and queue integration.
 */
import {
  trackEvent,
  setAnalyticsConsent,
  getAnalyticsConsent,
  resetTrackerState,
} from "../../src/core/analytics/tracker";
import { getQueuedAnalyticsEvents, clearQueue } from "../../src/core/analytics/queue";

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
}));

beforeEach(async () => {
  Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
  resetTrackerState();
  await setAnalyticsConsent(true);
});

describe("analytics tracker", () => {
  it("tracks a valid event when consent is enabled", async () => {
    await trackEvent("pledge_taken", { localDate: "2026-03-15" });
    const queue = await getQueuedAnalyticsEvents();
    expect(queue).toHaveLength(1);
    expect(queue[0].eventName).toBe("pledge_taken");
  });

  it("no-ops when consent is disabled", async () => {
    await setAnalyticsConsent(false);
    await trackEvent("pledge_taken", { localDate: "2026-03-15" });
    const queue = await getQueuedAnalyticsEvents();
    expect(queue).toHaveLength(0);
  });

  it("attaches anonymous_id metadata", async () => {
    await trackEvent("app_opened", {});
    const queue = await getQueuedAnalyticsEvents();
    expect(queue[0].anonymousId).toMatch(/^anon_/);
  });

  it("attaches session_id metadata", async () => {
    await trackEvent("app_opened", {});
    const queue = await getQueuedAnalyticsEvents();
    expect(queue[0].sessionId).toMatch(/^sess_/);
  });

  it("attaches timestamp metadata", async () => {
    await trackEvent("app_opened", {});
    const queue = await getQueuedAnalyticsEvents();
    expect(queue[0].timestamp).toBeDefined();
    // Should be a valid ISO string
    expect(new Date(queue[0].timestamp).toISOString()).toBe(queue[0].timestamp);
  });

  it("uses same session_id for multiple events in same session", async () => {
    await trackEvent("app_opened", {});
    await trackEvent("pledge_taken", { localDate: "2026-03-15" });
    const queue = await getQueuedAnalyticsEvents();
    expect(queue[0].sessionId).toBe(queue[1].sessionId);
  });

  it("consent state persists", async () => {
    await setAnalyticsConsent(false);
    const consent = await getAnalyticsConsent();
    expect(consent).toBe(false);
  });

  it("consent defaults to true when not set", async () => {
    // Clear everything including consent key
    Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
    const consent = await getAnalyticsConsent();
    expect(consent).toBe(true);
  });
});
