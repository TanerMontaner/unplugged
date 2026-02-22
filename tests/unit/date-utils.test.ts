import {
  getLocalDateKey,
  parseLocalDateKey,
  isSameLocalDate,
  daysBetween,
  getYesterdayLocalDateKey,
  formatDateKeyForDisplay,
} from "../../src/utils/date";

describe("date utilities", () => {
  describe("getLocalDateKey", () => {
    it("should return YYYY-MM-DD for a given date", () => {
      const date = new Date(2026, 1, 22, 15, 30); // Feb 22, 2026 3:30 PM
      const key = getLocalDateKey(date);
      expect(key).toBe("2026-02-22");
    });

    it("should handle midnight boundary correctly", () => {
      const date = new Date(2026, 1, 22, 0, 0, 0); // midnight Feb 22
      expect(getLocalDateKey(date)).toBe("2026-02-22");
    });

    it("should handle just before midnight", () => {
      const date = new Date(2026, 1, 22, 23, 59, 59);
      expect(getLocalDateKey(date)).toBe("2026-02-22");
    });

    it("should respect timezone parameter", () => {
      // Create a UTC date at 2026-02-23 02:00 UTC
      const date = new Date("2026-02-23T02:00:00Z");

      // In UTC, this is Feb 23
      expect(getLocalDateKey(date, "UTC")).toBe("2026-02-23");

      // In Pacific (UTC-8), this would still be Feb 22
      expect(getLocalDateKey(date, "America/Los_Angeles")).toBe("2026-02-22");
    });
  });

  describe("parseLocalDateKey", () => {
    it("should parse a valid date key", () => {
      const date = parseLocalDateKey("2026-02-22");
      expect(date).not.toBeNull();
      expect(date!.getFullYear()).toBe(2026);
      expect(date!.getMonth()).toBe(1); // 0-indexed
      expect(date!.getDate()).toBe(22);
    });

    it("should return null for invalid format", () => {
      expect(parseLocalDateKey("not-a-date")).toBeNull();
      expect(parseLocalDateKey("2026/02/22")).toBeNull();
      expect(parseLocalDateKey("")).toBeNull();
    });

    it("should return null for impossible dates", () => {
      expect(parseLocalDateKey("2026-02-30")).toBeNull();
      expect(parseLocalDateKey("2026-13-01")).toBeNull();
    });
  });

  describe("isSameLocalDate", () => {
    it("should return true for same day", () => {
      const a = new Date(2026, 1, 22, 10, 0);
      const b = new Date(2026, 1, 22, 22, 0);
      expect(isSameLocalDate(a, b)).toBe(true);
    });

    it("should return false for different days", () => {
      const a = new Date(2026, 1, 22, 23, 59);
      const b = new Date(2026, 1, 23, 0, 1);
      expect(isSameLocalDate(a, b)).toBe(false);
    });
  });

  describe("daysBetween", () => {
    it("should return 0 for same day", () => {
      expect(daysBetween("2026-02-22", "2026-02-22")).toBe(0);
    });

    it("should return positive for future dates", () => {
      expect(daysBetween("2026-02-22", "2026-02-25")).toBe(3);
    });

    it("should return negative for past dates", () => {
      expect(daysBetween("2026-02-25", "2026-02-22")).toBe(-3);
    });

    it("should return null for invalid keys", () => {
      expect(daysBetween("invalid", "2026-02-22")).toBeNull();
    });
  });

  describe("formatDateKeyForDisplay", () => {
    it("should format date for display", () => {
      const result = formatDateKeyForDisplay("2026-02-22");
      expect(result).toContain("Feb");
      expect(result).toContain("22");
      expect(result).toContain("2026");
    });

    it("should return raw key for invalid input", () => {
      expect(formatDateKeyForDisplay("invalid")).toBe("invalid");
    });
  });
});
