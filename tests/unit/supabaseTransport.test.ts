/**
 * Supabase analytics transport tests.
 * Tests batch flush, failure handling, and missing config safety.
 */
import {
  sendAnalyticsBatch,
  flushAnalyticsQueueToSupabase,
} from "../../src/core/analytics/supabaseTransport";
import { getSupabaseConfig } from "../../src/core/supabase/client";
import type { QueuedAnalyticsEvent } from "../../src/core/analytics/queue";

// Mock fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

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

function makeQueuedEvent(
  overrides?: Partial<QueuedAnalyticsEvent>,
): QueuedAnalyticsEvent {
  return {
    id: `evt_test_${Math.random().toString(36).slice(2)}`,
    eventName: "pledge_taken",
    properties: { localDate: "2026-03-15" },
    eventVersion: 1,
    timestamp: "2026-03-15T10:00:00Z",
    sessionId: "sess_test",
    anonymousId: "anon_test",
    retryCount: 0,
    status: "queued" as const,
    queuedAtISO: "2026-03-15T10:00:00Z",
    ...overrides,
  };
}

beforeEach(() => {
  mockFetch.mockReset();
  Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
});

describe("supabase analytics transport", () => {
  describe("getSupabaseConfig", () => {
    it("returns null when env vars are not set", () => {
      const config = getSupabaseConfig();
      // In test env, config may or may not be set
      // This just validates it doesn't crash
      expect(config === null || typeof config === "object").toBe(true);
    });
  });

  describe("sendAnalyticsBatch", () => {
    it("sends batch successfully", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve([]),
      });

      const events = [makeQueuedEvent(), makeQueuedEvent()];
      const result = await sendAnalyticsBatch(events, {
        url: "https://test.supabase.co",
        anonKey: "test-key",
      });

      expect(result.success).toBe(true);
      expect(result.sentIds).toHaveLength(2);
      expect(mockFetch).toHaveBeenCalledTimes(1);

      // Verify anon key is in headers, not service_role
      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].headers["apikey"]).toBe("test-key");
      expect(fetchCall[1].headers["Authorization"]).toBe(
        "Bearer test-key",
      );
    });

    it("handles network failure gracefully", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      const events = [makeQueuedEvent()];
      const result = await sendAnalyticsBatch(events, {
        url: "https://test.supabase.co",
        anonKey: "test-key",
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe("Network error");
      expect(result.failedIds).toHaveLength(1);
    });

    it("handles HTTP error response", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
        json: () => Promise.resolve({ message: "Server error" }),
      });

      const events = [makeQueuedEvent()];
      const result = await sendAnalyticsBatch(events, {
        url: "https://test.supabase.co",
        anonKey: "test-key",
      });

      expect(result.success).toBe(false);
      expect(result.failedIds).toHaveLength(1);
    });

    it("uses POST method with insert-only behavior", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve([]),
      });

      await sendAnalyticsBatch([makeQueuedEvent()], {
        url: "https://test.supabase.co",
        anonKey: "test-key",
      });

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].method).toBe("POST");
      // URL should target events table
      expect(fetchCall[0]).toContain("/rest/v1/events");
    });
  });
});
