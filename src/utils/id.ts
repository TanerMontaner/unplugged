/**
 * ID generation utilities.
 * No external uuid dependency — uses crypto.randomUUID() or fallback.
 */

/**
 * Generate a stable anonymous ID for analytics.
 * Format: "anon_" + random UUID. No PII.
 */
export function createAnonymousId(): string {
  return `anon_${generateUUID()}`;
}

/**
 * Generate a session ID for analytics session tracking.
 * Format: "sess_" + random UUID.
 */
export function createSessionId(): string {
  return `sess_${generateUUID()}`;
}

/**
 * Generate a focus session ID.
 * Format: "focus_" + random UUID.
 */
export function createFocusSessionId(): string {
  return `focus_${generateUUID()}`;
}

/**
 * Generate a queued event ID.
 * Format: "evt_" + random UUID.
 */
export function createEventId(): string {
  return `evt_${generateUUID()}`;
}

/**
 * Generate a UUID v4.
 * Uses crypto.randomUUID if available, otherwise falls back to manual generation.
 */
function generateUUID(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  // Fallback for environments without crypto.randomUUID
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
