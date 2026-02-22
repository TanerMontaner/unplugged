/**
 * Why/Vision feature contracts.
 * Function signatures only — no implementation.
 */

export type WhyData = {
  primary: string;
  short: string; // max 42 chars, widget-safe
};

export type WhyValidationResult = {
  valid: boolean;
  shortTruncated: boolean;
  sanitizedShort: string;
};

export const WHY_SHORT_MAX_LENGTH = 42;
