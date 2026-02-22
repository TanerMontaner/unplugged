/**
 * Analytics queue tests.
 * Persistent local queue with retry metadata.
 */
import {
  enqueueAnalyticsEvent,
  getQueuedAnalyticsEvents,
  markEventsSent,
  markEventsFailed,
  pruneQueue,
  clearQueue,
} from "../../src/core/analytics/queue";
import type { RawAnalyticsEvent } from "../../src/core/analytics/events";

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

function makeEvent(name: string = "pledge_taken"): RawAnalyticsEvent {
  return {
    eventName: name as RawAnalyticsEvent["eventName"],
    properties: { localDate: "2026-03-15" },
    eventVersion: 1,
  };
}

beforeEach(() => {
  Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
});

describe("analytics queue", () => {
  it("enqueues an event", async () => {
    await enqueueAnalyticsEvent(makeEvent());
    const queue = await getQueuedAnalyticsEvents();
    expect(queue).toHaveLength(1);
    expect(queue[0].eventName).toBe("pledge_taken");
    expect(queue[0].status).toBe("queued");
    expect(queue[0].retryCount).toBe(0);
    expect(queue[0].id).toMatch(/^evt_/);
    expect(queue[0].queuedAtISO).toBeDefined();
  });

  it("enqueues multiple events", async () => {
    await enqueueAnalyticsEvent(makeEvent("pledge_taken"));
    await enqueueAnalyticsEvent(makeEvent("app_opened"));
    const queue = await getQueuedAnalyticsEvents();
    expect(queue).toHaveLength(2);
  });

  it("marks events as sent", async () => {
    await enqueueAnalyticsEvent(makeEvent());
    const before = await getQueuedAnalyticsEvents();
    await markEventsSent([before[0].id]);
    const after = await getQueuedAnalyticsEvents();
    expect(after).toHaveLength(0);
  });

  it("marks events as failed with error", async () => {
    await enqueueAnalyticsEvent(makeEvent());
    const before = await getQueuedAnalyticsEvents();
    await markEventsFailed([before[0].id], "network_error");
    const after = await getQueuedAnalyticsEvents();
    expect(after).toHaveLength(1);
    expect(after[0].retryCount).toBe(1);
    expect(after[0].lastError).toBe("network_error");
    expect(after[0].status).toBe("queued");
  });

  it("prunes queue by max count", async () => {
    for (let i = 0; i < 5; i++) {
      await enqueueAnalyticsEvent(makeEvent());
    }
    const before = await getQueuedAnalyticsEvents();
    expect(before).toHaveLength(5);

    await pruneQueue({ maxCount: 3 });
    const after = await getQueuedAnalyticsEvents();
    expect(after).toHaveLength(3);
  });

  it("prunes queue by max age", async () => {
    await enqueueAnalyticsEvent(makeEvent());

    // Manipulate the queue to make the event old
    const queue = await getQueuedAnalyticsEvents();
    const oldDate = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString();
    queue[0].queuedAtISO = oldDate;
    const storageKey = "@unplugged/analytics_queue";
    mockStorage[storageKey] = JSON.stringify(queue);

    await pruneQueue({ maxAgeDays: 7 });
    const after = await getQueuedAnalyticsEvents();
    expect(after).toHaveLength(0);
  });

  it("clears the entire queue", async () => {
    await enqueueAnalyticsEvent(makeEvent());
    await enqueueAnalyticsEvent(makeEvent());
    await clearQueue();
    const after = await getQueuedAnalyticsEvents();
    expect(after).toHaveLength(0);
  });
});
