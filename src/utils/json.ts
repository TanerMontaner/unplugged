/**
 * Safe JSON parse/stringify helpers.
 * Never crash the app on malformed data.
 */

/**
 * Safely parse a JSON string with a typed fallback.
 * Returns the fallback value if parsing fails.
 */
export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Safely stringify a value to JSON.
 * Returns null if serialization fails.
 */
export function safeJsonStringify(value: unknown): string | null {
  try {
    return JSON.stringify(value);
  } catch {
    return null;
  }
}
