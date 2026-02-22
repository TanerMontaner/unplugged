/**
 * Analytics flush scheduler tests.
 * Validates throttling, concurrent flush prevention, and lifecycle triggers.
 */
import {
  maybeFlushAnalyticsQueue,
  resetFlushState,
  getFlushState,
} from "../../src/core/analytics/flushScheduler";

// Mock the transport
jest.mock("../../src/core/analytics/supabaseTransport", () => ({
  flushAnalyticsQueueToSupabase: jest.fn(() =>
    Promise.resolve({ success: true, sentIds: ["evt_1"], failedIds: [] }),
  ),
}));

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

const {
  flushAnalyticsQueueToSupabase: mockFlush,
} = jest.requireMock("../../src/core/analytics/supabaseTransport");

beforeEach(() => {
  resetFlushState();
  (mockFlush as jest.Mock).mockClear();
  Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
});

describe("analytics flush scheduler", () => {
  it("flushes on first call", async () => {
    const result = await maybeFlushAnalyticsQueue("app_start");
    expect(result.attempted).toBe(true);
    expect(mockFlush).toHaveBeenCalledTimes(1);
  });

  it("throttles repeated calls within window", async () => {
    await maybeFlushAnalyticsQueue("app_start");
    const second = await maybeFlushAnalyticsQueue("foreground");
    expect(second.attempted).toBe(false);
    expect(second.reason).toBe("throttled");
    expect(mockFlush).toHaveBeenCalledTimes(1);
  });

  it("allows flush after throttle window expires", async () => {
    await maybeFlushAnalyticsQueue("app_start");

    // Simulate time passing beyond throttle window
    const state = getFlushState();
    state.lastFlushAttemptMs = Date.now() - 120_000; // 2 minutes ago

    const result = await maybeFlushAnalyticsQueue("foreground");
    expect(result.attempted).toBe(true);
    expect(mockFlush).toHaveBeenCalledTimes(2);
  });

  it("prevents concurrent flush attempts", async () => {
    // Make the flush take some time
    (mockFlush as jest.Mock).mockImplementationOnce(
      () => new Promise((resolve) => setTimeout(() => resolve({
        success: true, sentIds: [], failedIds: [],
      }), 50)),
    );

    // Fire two flushes concurrently
    const [first, second] = await Promise.all([
      maybeFlushAnalyticsQueue("app_start"),
      maybeFlushAnalyticsQueue("foreground"),
    ]);

    expect(first.attempted).toBe(true);
    expect(second.attempted).toBe(false);
    expect(second.reason).toBe("already_flushing");
    expect(mockFlush).toHaveBeenCalledTimes(1);
  });

  it("resets flush lock after completion", async () => {
    await maybeFlushAnalyticsQueue("app_start");

    // Reset throttle to allow another flush
    const state = getFlushState();
    state.lastFlushAttemptMs = 0;

    const result = await maybeFlushAnalyticsQueue("foreground");
    expect(result.attempted).toBe(true);
    expect(mockFlush).toHaveBeenCalledTimes(2);
  });

  it("handles flush failure without breaking state", async () => {
    (mockFlush as jest.Mock).mockResolvedValueOnce({
      success: false,
      sentIds: [],
      failedIds: ["evt_1"],
      error: "offline",
    });

    const result = await maybeFlushAnalyticsQueue("app_start");
    expect(result.attempted).toBe(true);
    // Should still be able to retry after throttle
    const state = getFlushState();
    expect(state.isFlushing).toBe(false);
  });

  it("handles flush crash without leaving lock stuck", async () => {
    (mockFlush as jest.Mock).mockRejectedValueOnce(new Error("crash"));

    const result = await maybeFlushAnalyticsQueue("app_start");
    expect(result.attempted).toBe(true);
    // Lock should be released
    const state = getFlushState();
    expect(state.isFlushing).toBe(false);
  });
});
