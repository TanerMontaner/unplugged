/**
 * Analytics event queue — persistent local storage.
 * Events are queued here and flushed to Supabase by the transport layer.
 * Queue survives app restarts via AsyncStorage.
 */
import { getItem, setItem } from "../storage/storage";
import { STORAGE_KEYS } from "../storage/keys";
import { createEventId } from "../../utils/id";
import type { RawAnalyticsEvent } from "./events";

/** A queued event with retry and status metadata. */
export type QueuedAnalyticsEvent = {
  id: string;
  eventName: string;
  properties: Record<string, unknown>;
  eventVersion: number;
  timestamp: string;
  sessionId: string;
  anonymousId: string;
  retryCount: number;
  status: "queued" | "sending" | "sent" | "failed";
  queuedAtISO: string;
  lastError?: string;
};

/** Enqueue a raw event with full metadata (attached by tracker). */
export async function enqueueAnalyticsEvent(
  event: RawAnalyticsEvent & {
    timestamp?: string;
    sessionId?: string;
    anonymousId?: string;
  },
): Promise<void> {
  const queue = await getQueuedAnalyticsEvents();
  const item: QueuedAnalyticsEvent = {
    id: createEventId(),
    eventName: event.eventName,
    properties: event.properties,
    eventVersion: event.eventVersion,
    timestamp: event.timestamp ?? new Date().toISOString(),
    sessionId: event.sessionId ?? "",
    anonymousId: event.anonymousId ?? "",
    retryCount: 0,
    status: "queued",
    queuedAtISO: new Date().toISOString(),
  };
  queue.push(item);
  await setItem(STORAGE_KEYS.ANALYTICS_QUEUE, queue);
}

/** Get all queued events. */
export async function getQueuedAnalyticsEvents(): Promise<
  QueuedAnalyticsEvent[]
> {
  return getItem<QueuedAnalyticsEvent[]>(STORAGE_KEYS.ANALYTICS_QUEUE, []);
}

/** Remove sent events from the queue. */
export async function markEventsSent(eventIds: string[]): Promise<void> {
  const idSet = new Set(eventIds);
  const queue = await getQueuedAnalyticsEvents();
  const remaining = queue.filter((e) => !idSet.has(e.id));
  await setItem(STORAGE_KEYS.ANALYTICS_QUEUE, remaining);
}

/** Mark events as failed, incrementing retry count. */
export async function markEventsFailed(
  eventIds: string[],
  error?: string,
): Promise<void> {
  const idSet = new Set(eventIds);
  const queue = await getQueuedAnalyticsEvents();
  const updated = queue.map((e) => {
    if (idSet.has(e.id)) {
      return {
        ...e,
        retryCount: e.retryCount + 1,
        lastError: error,
        status: "queued" as const,
      };
    }
    return e;
  });
  await setItem(STORAGE_KEYS.ANALYTICS_QUEUE, updated);
}

/** Prune old or excess events from the queue. */
export async function pruneQueue(options: {
  maxCount?: number;
  maxAgeDays?: number;
}): Promise<void> {
  let queue = await getQueuedAnalyticsEvents();

  if (options.maxAgeDays !== undefined) {
    const cutoff = Date.now() - options.maxAgeDays * 24 * 60 * 60 * 1000;
    queue = queue.filter(
      (e) => new Date(e.queuedAtISO).getTime() >= cutoff,
    );
  }

  if (options.maxCount !== undefined && queue.length > options.maxCount) {
    // Keep the most recent events
    queue = queue.slice(queue.length - options.maxCount);
  }

  await setItem(STORAGE_KEYS.ANALYTICS_QUEUE, queue);
}

/** Clear the entire queue. */
export async function clearQueue(): Promise<void> {
  await setItem(STORAGE_KEYS.ANALYTICS_QUEUE, []);
}
