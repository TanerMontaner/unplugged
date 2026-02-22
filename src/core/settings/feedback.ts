/**
 * Feedback submission — insert-only to Supabase feedback table.
 * No PII required. Validates non-empty message.
 */
import type { SupabaseConfig } from "../supabase/client";

export type FeedbackInput = {
  category: string;
  message: string;
  appVersion?: string;
  supabaseConfig: SupabaseConfig;
};

export type FeedbackResult = {
  success: boolean;
  error?: string;
};

/**
 * Submit feedback to Supabase feedback table.
 * Rejects empty messages. Returns structured result (never throws).
 */
export async function submitFeedback(
  input: FeedbackInput,
): Promise<FeedbackResult> {
  const trimmed = input.message.trim();
  if (trimmed.length === 0) {
    return { success: false, error: "Message cannot be empty" };
  }

  try {
    const response = await fetch(
      `${input.supabaseConfig.url}/rest/v1/feedback`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: input.supabaseConfig.anonKey,
          Authorization: `Bearer ${input.supabaseConfig.anonKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          category: input.category,
          message: trimmed,
          app_version: input.appVersion ?? null,
        }),
      },
    );

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  }
}
