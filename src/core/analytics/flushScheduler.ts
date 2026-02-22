/**
 * Analytics flush scheduler — app lifecycle integration.
 * Triggers queue flush on app start and foreground.
 * Throttled. Never blocks UI. Concurrent flush lock prevents overlap.
 */
import { flushAnalyticsQueueToSupabase } from "./supabaseTransport";

/** Minimum interval between flush attempts (ms). */
const THROTTLE_WINDOW_MS = 60_000; // 60 seconds

type FlushReason = "app_start" | "foreground" | "manual";

type FlushState = {
  lastFlushAttemptMs: number;
  isFlushing: boolean;
};

type FlushResult = {
  attempted: boolean;
  reason?: "throttled" | "already_flushing";
  success?: boolean;
  error?: string;
};

/** In-memory flush state (resets on app restart, which is fine). */
const flushState: FlushState = {
  lastFlushAttemptMs: 0,
  isFlushing: false,
};

/** Get current flush state (exposed for testing). */
export function getFlushState(): FlushState {
  return flushState;
}

/** Reset flush state (for testing). */
export function resetFlushState(): void {
  flushState.lastFlushAttemptMs = 0;
  flushState.isFlushing = false;
}

/**
 * Attempt to flush the analytics queue if conditions are met.
 * Fire-and-forget safe — never throws, never blocks UI.
 */
export async function maybeFlushAnalyticsQueue(
  _reason: FlushReason,
): Promise<FlushResult> {
  // Concurrent flush guard
  if (flushState.isFlushing) {
    return { attempted: false, reason: "already_flushing" };
  }

  // Throttle guard
  const now = Date.now();
  if (now - flushState.lastFlushAttemptMs < THROTTLE_WINDOW_MS) {
    return { attempted: false, reason: "throttled" };
  }

  flushState.isFlushing = true;
  flushState.lastFlushAttemptMs = now;

  try {
    const result = await flushAnalyticsQueueToSupabase();
    return {
      attempted: true,
      success: result.success,
      error: result.error,
    };
  } catch (err) {
    return {
      attempted: true,
      success: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  } finally {
    flushState.isFlushing = false;
  }
}
