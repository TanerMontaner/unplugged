/**
 * Analytics tracker — the public API for tracking events.
 * Validates events, attaches metadata, respects consent, writes to queue.
 * Never calls network directly — queue + transport handle that.
 */
import { getItem, setItem } from "../storage/storage";
import { STORAGE_KEYS } from "../storage/keys";
import { createAnonymousId, createSessionId } from "../../utils/id";
import {
  validateAnalyticsPayload,
  type AnalyticsEventName,
  type AnalyticsPayloadMap,
} from "./events";
import { enqueueAnalyticsEvent } from "./queue";

/** In-memory session state (regenerated each app session). */
let currentSessionId: string = createSessionId();
let cachedAnonymousId: string | null = null;

/** Reset tracker state (for testing). */
export function resetTrackerState(): void {
  currentSessionId = createSessionId();
  cachedAnonymousId = null;
}

/** Get or create the anonymous ID (persisted across sessions). */
async function getAnonymousId(): Promise<string> {
  if (cachedAnonymousId) return cachedAnonymousId;

  const profile = await getItem<{ anonymousId?: string } | null>(
    STORAGE_KEYS.USER_PROFILE,
    null,
  );
  if (profile?.anonymousId) {
    cachedAnonymousId = profile.anonymousId;
    return cachedAnonymousId;
  }

  // Generate and cache in memory (profile creation handles persistence)
  cachedAnonymousId = createAnonymousId();
  return cachedAnonymousId;
}

/**
 * Track an analytics event.
 * No-ops if consent is disabled. Validates event name, attaches metadata.
 */
export async function trackEvent<K extends AnalyticsEventName>(
  eventName: K,
  properties: AnalyticsPayloadMap[K],
): Promise<void> {
  const consent = await getAnalyticsConsent();
  if (!consent) return;

  // Validate event name is known
  validateAnalyticsPayload(
    eventName,
    properties as Record<string, unknown>,
  );

  const anonymousId = await getAnonymousId();

  await enqueueAnalyticsEvent({
    eventName,
    properties: properties as Record<string, unknown>,
    eventVersion: 1,
    timestamp: new Date().toISOString(),
    sessionId: currentSessionId,
    anonymousId,
  });
}

/** Set analytics consent state. */
export async function setAnalyticsConsent(
  enabled: boolean,
): Promise<void> {
  await setItem(STORAGE_KEYS.ANALYTICS_CONSENT, enabled);
}

/** Get analytics consent state. Defaults to true if not set. */
export async function getAnalyticsConsent(): Promise<boolean> {
  return getItem<boolean>(STORAGE_KEYS.ANALYTICS_CONSENT, true);
}
