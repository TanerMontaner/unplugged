/**
 * Supabase analytics transport — insert-only, anon key only.
 * Flushes queued events to Supabase `events` table via PostgREST API.
 * NEVER reads from events table. NEVER uses service_role key.
 */
import type { SupabaseConfig } from "../supabase/client";
import { getSupabaseConfig } from "../supabase/client";
import {
  getQueuedAnalyticsEvents,
  markEventsSent,
  markEventsFailed,
} from "./queue";

export type BatchResult = {
  success: boolean;
  sentIds: string[];
  failedIds: string[];
  error?: string;
};

/**
 * Send a batch of analytics events to Supabase.
 * Uses fetch directly against PostgREST (no SDK dependency).
 */
export async function sendAnalyticsBatch(
  events: { id: string; eventName: string; properties: Record<string, unknown>; timestamp: string; sessionId: string; anonymousId: string; eventVersion: number }[],
  config: SupabaseConfig,
): Promise<BatchResult> {
  const ids = events.map((e) => e.id);

  try {
    const rows = events.map((e) => ({
      event_name: e.eventName,
      properties: e.properties,
      timestamp: e.timestamp,
      session_id: e.sessionId,
      anonymous_id: e.anonymousId,
      event_version: e.eventVersion,
    }));

    const response = await fetch(`${config.url}/rest/v1/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify(rows),
    });

    if (!response.ok) {
      return {
        success: false,
        sentIds: [],
        failedIds: ids,
        error: `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    return { success: true, sentIds: ids, failedIds: [] };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return {
      success: false,
      sentIds: [],
      failedIds: ids,
      error: message,
    };
  }
}

/**
 * Flush the local analytics queue to Supabase.
 * Gets config from environment. Marks events sent/failed.
 * Returns structured result (never throws).
 */
export async function flushAnalyticsQueueToSupabase(): Promise<BatchResult> {
  const config = getSupabaseConfig();
  if (!config) {
    return {
      success: false,
      sentIds: [],
      failedIds: [],
      error: "Supabase not configured",
    };
  }

  const queue = await getQueuedAnalyticsEvents();
  const pending = queue.filter((e) => e.status === "queued");

  if (pending.length === 0) {
    return { success: true, sentIds: [], failedIds: [] };
  }

  const result = await sendAnalyticsBatch(pending, config);

  if (result.sentIds.length > 0) {
    await markEventsSent(result.sentIds);
  }
  if (result.failedIds.length > 0) {
    await markEventsFailed(result.failedIds, result.error);
  }

  return result;
}
