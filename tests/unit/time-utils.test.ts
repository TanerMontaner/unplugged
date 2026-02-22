import {
  parseTimeString,
  createDateAtTime,
  addMinutes,
  minutesSince,
  formatMinutes,
} from "../../src/utils/time";

describe("time utilities", () => {
  describe("parseTimeString", () => {
    it("should parse valid time strings", () => {
      expect(parseTimeString("09:00")).toEqual({ hours: 9, minutes: 0 });
      expect(parseTimeString("21:30")).toEqual({ hours: 21, minutes: 30 });
      expect(parseTimeString("0:00")).toEqual({ hours: 0, minutes: 0 });
      expect(parseTimeString("23:59")).toEqual({ hours: 23, minutes: 59 });
    });

    it("should return null for invalid formats", () => {
      expect(parseTimeString("25:00")).toBeNull();
      expect(parseTimeString("12:60")).toBeNull();
      expect(parseTimeString("abc")).toBeNull();
      expect(parseTimeString("")).toBeNull();
    });
  });

  describe("createDateAtTime", () => {
    it("should create a date at the specified time", () => {
      const date = createDateAtTime("2026-02-22", "21:00");
      expect(date).not.toBeNull();
      expect(date!.getHours()).toBe(21);
      expect(date!.getMinutes()).toBe(0);
      expect(date!.getDate()).toBe(22);
    });

    it("should return null for invalid inputs", () => {
      expect(createDateAtTime("invalid", "21:00")).toBeNull();
      expect(createDateAtTime("2026-02-22", "invalid")).toBeNull();
    });
  });

  describe("addMinutes", () => {
    it("should add minutes to a date", () => {
      const date = new Date(2026, 1, 22, 21, 0);
      const result = addMinutes(date, 120);
      expect(result.getHours()).toBe(23);
      expect(result.getMinutes()).toBe(0);
    });

    it("should handle crossing midnight", () => {
      const date = new Date(2026, 1, 22, 23, 0);
      const result = addMinutes(date, 120);
      expect(result.getDate()).toBe(23);
      expect(result.getHours()).toBe(1);
    });
  });

  describe("minutesSince", () => {
    it("should return positive minutes for past dates", () => {
      const past = new Date(2026, 1, 22, 20, 0);
      const now = new Date(2026, 1, 22, 21, 30);
      expect(minutesSince(past, now)).toBe(90);
    });

    it("should return negative for future dates", () => {
      const future = new Date(2026, 1, 22, 22, 0);
      const now = new Date(2026, 1, 22, 21, 0);
      expect(minutesSince(future, now)).toBe(-60);
    });
  });

  describe("formatMinutes", () => {
    it("should format minutes-only durations", () => {
      expect(formatMinutes(25)).toBe("25m");
    });

    it("should format hours-only durations", () => {
      expect(formatMinutes(60)).toBe("1h");
    });

    it("should format mixed durations", () => {
      expect(formatMinutes(90)).toBe("1h 30m");
    });
  });
});
