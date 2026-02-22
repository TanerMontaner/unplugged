/**
 * Why formatter tests.
 * Validates normalization, widget-safe truncation, and validation.
 */
import {
  deriveWidgetSafeWhyShort,
  normalizeWhyText,
  validateWhyLength,
} from "../../src/features/why/whyFormatter";
import { WHY_SHORT_MAX_LENGTH } from "../../src/features/why/contracts";

describe("normalizeWhyText", () => {
  it("trims whitespace", () => {
    expect(normalizeWhyText("  hello  ")).toBe("hello");
  });

  it("collapses internal whitespace", () => {
    expect(normalizeWhyText("be   more   present")).toBe("be more present");
  });

  it("trims and collapses combined", () => {
    expect(normalizeWhyText("  ace   my  exams  ")).toBe("ace my exams");
  });

  it("returns empty string for whitespace-only input", () => {
    expect(normalizeWhyText("   ")).toBe("");
  });

  it("strips newlines and tabs", () => {
    expect(normalizeWhyText("focus\nat\twork")).toBe("focus at work");
  });
});

describe("deriveWidgetSafeWhyShort", () => {
  it("returns short text unchanged", () => {
    expect(deriveWidgetSafeWhyShort("Ace my exams")).toBe("Ace my exams");
  });

  it("returns text at exactly max length unchanged", () => {
    const exact = "a".repeat(WHY_SHORT_MAX_LENGTH);
    expect(deriveWidgetSafeWhyShort(exact)).toBe(exact);
    expect(deriveWidgetSafeWhyShort(exact).length).toBe(WHY_SHORT_MAX_LENGTH);
  });

  it("truncates with ellipsis when over max length", () => {
    const long = "I want to be more present with my family and friends always";
    const result = deriveWidgetSafeWhyShort(long);
    expect(result.length).toBeLessThanOrEqual(WHY_SHORT_MAX_LENGTH);
    expect(result.endsWith("…")).toBe(true);
  });

  it("normalizes before truncating", () => {
    const messy = "  ace   my   exams  ";
    expect(deriveWidgetSafeWhyShort(messy)).toBe("ace my exams");
  });

  it("returns empty string for empty input", () => {
    expect(deriveWidgetSafeWhyShort("")).toBe("");
    expect(deriveWidgetSafeWhyShort("   ")).toBe("");
  });
});

describe("validateWhyLength", () => {
  it("returns valid for short text", () => {
    const result = validateWhyLength("Ace my exams");
    expect(result.valid).toBe(true);
    expect(result.shortTruncated).toBe(false);
    expect(result.sanitizedShort).toBe("Ace my exams");
  });

  it("returns valid but truncated for long text", () => {
    const long = "I want to focus deeply on my work and be more present with family";
    const result = validateWhyLength(long);
    expect(result.valid).toBe(true);
    expect(result.shortTruncated).toBe(true);
    expect(result.sanitizedShort.length).toBeLessThanOrEqual(WHY_SHORT_MAX_LENGTH);
  });

  it("returns invalid for empty text", () => {
    const result = validateWhyLength("");
    expect(result.valid).toBe(false);
  });

  it("returns invalid for whitespace-only text", () => {
    const result = validateWhyLength("   ");
    expect(result.valid).toBe(false);
  });

  it("accepts custom maxChars", () => {
    const result = validateWhyLength("Hello world", 5);
    expect(result.shortTruncated).toBe(true);
    expect(result.sanitizedShort.length).toBeLessThanOrEqual(5);
  });
});
