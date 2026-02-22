/**
 * Analytics event types.
 * No runtime logic — types only.
 * Event names must match docs/event-taxonomy.md.
 */

export type AnalyticsEvent = {
  eventName: string;
  properties: Record<string, unknown>;
  timestamp: string; // ISO string
  sessionId: string;
  anonymousId: string;
  eventVersion: number;
};

export type QueuedEvent = AnalyticsEvent & {
  id: string;
  retryCount: number;
  status: "queued" | "sending" | "sent" | "failed";
};
