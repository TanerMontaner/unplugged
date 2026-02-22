/**
 * Why formatter — centralizes text normalization and widget-safe truncation.
 * Single source of truth for whyShort derivation. No storage, no side effects.
 */
import { WHY_SHORT_MAX_LENGTH, type WhyValidationResult } from "./contracts";

/**
 * Normalize why text: trim, collapse whitespace, strip newlines/tabs.
 */
export function normalizeWhyText(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

/**
 * Derive a widget-safe short version of the why text.
 * Normalizes first, then truncates with ellipsis if over max length.
 */
export function deriveWidgetSafeWhyShort(input: string): string {
  const normalized = normalizeWhyText(input);
  if (normalized.length === 0) return "";
  if (normalized.length <= WHY_SHORT_MAX_LENGTH) return normalized;
  return normalized.slice(0, WHY_SHORT_MAX_LENGTH - 1) + "…";
}

/**
 * Validate why text and return sanitized short version.
 */
export function validateWhyLength(
  input: string,
  maxChars: number = WHY_SHORT_MAX_LENGTH,
): WhyValidationResult {
  const normalized = normalizeWhyText(input);

  if (normalized.length === 0) {
    return { valid: false, shortTruncated: false, sanitizedShort: "" };
  }

  if (normalized.length <= maxChars) {
    return { valid: true, shortTruncated: false, sanitizedShort: normalized };
  }

  return {
    valid: true,
    shortTruncated: true,
    sanitizedShort: normalized.slice(0, maxChars - 1) + "…",
  };
}
