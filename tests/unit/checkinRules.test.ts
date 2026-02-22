import {
  GRACE_WINDOW_MINUTES,
  RETRO_CHECKIN_CUTOFF_LOCAL_HOUR,
  isWithinCheckinWindow,
  isWithinGraceWindow,
  isRetroCheckinEligible,
  getGraceWindowEnd,
  getCheckinEligibility,
} from "../../src/features/pledge/checkinRules";

describe("checkin timing rules", () => {
  describe("constants", () => {
    it("exports GRACE_WINDOW_MINUTES as 120", () => {
      expect(GRACE_WINDOW_MINUTES).toBe(120);
    });

    it("exports RETRO_CHECKIN_CUTOFF_LOCAL_HOUR as 12", () => {
      expect(RETRO_CHECKIN_CUTOFF_LOCAL_HOUR).toBe(12);
    });
  });

  describe("isWithinCheckinWindow", () => {
    it("allows check-in after reminder time", () => {
      expect(
        isWithinCheckinWindow("21:00", new Date("2026-03-15T21:30:00")),
      ).toBe(true);
    });

    it("allows check-in at exactly reminder time", () => {
      expect(
        isWithinCheckinWindow("21:00", new Date("2026-03-15T21:00:00")),
      ).toBe(true);
    });

    it("rejects check-in before reminder time", () => {
      expect(
        isWithinCheckinWindow("21:00", new Date("2026-03-15T14:00:00")),
      ).toBe(false);
    });

    it("rejects check-in 1 minute before reminder time", () => {
      expect(
        isWithinCheckinWindow("21:00", new Date("2026-03-15T20:59:00")),
      ).toBe(false);
    });

    it("allows check-in at 23:59 for 21:00 reminder", () => {
      expect(
        isWithinCheckinWindow("21:00", new Date("2026-03-15T23:59:00")),
      ).toBe(true);
    });
  });

  describe("getGraceWindowEnd", () => {
    it("returns reminder time + GRACE_WINDOW_MINUTES", () => {
      const end = getGraceWindowEnd("21:00", "2026-03-15");
      // 21:00 + 120 min = 23:00 on same day
      expect(end).toEqual(new Date(2026, 2, 15, 23, 0));
    });

    it("handles crossing midnight", () => {
      const end = getGraceWindowEnd("23:00", "2026-03-15");
      // 23:00 + 120 min = 01:00 next day
      expect(end).toEqual(new Date(2026, 2, 16, 1, 0));
    });
  });

  describe("isWithinGraceWindow", () => {
    it("allows within grace window", () => {
      const graceEnd = new Date(2026, 2, 15, 23, 0);
      const now = new Date(2026, 2, 15, 22, 30);
      expect(isWithinGraceWindow(graceEnd, now)).toBe(true);
    });

    it("allows at exactly grace window end", () => {
      const graceEnd = new Date(2026, 2, 15, 23, 0);
      const now = new Date(2026, 2, 15, 23, 0);
      expect(isWithinGraceWindow(graceEnd, now)).toBe(true);
    });

    it("rejects after grace window", () => {
      const graceEnd = new Date(2026, 2, 15, 23, 0);
      const now = new Date(2026, 2, 15, 23, 1);
      expect(isWithinGraceWindow(graceEnd, now)).toBe(false);
    });
  });

  describe("isRetroCheckinEligible", () => {
    it("allows retro check-in for yesterday", () => {
      expect(isRetroCheckinEligible("2026-03-14", "2026-03-15", 9)).toBe(true);
    });

    it("rejects retro check-in for 2 days ago", () => {
      expect(isRetroCheckinEligible("2026-03-13", "2026-03-15", 9)).toBe(false);
    });

    it("rejects retro check-in after cutoff hour", () => {
      expect(isRetroCheckinEligible("2026-03-14", "2026-03-15", 13)).toBe(false);
    });

    it("allows retro check-in at exactly cutoff hour", () => {
      expect(isRetroCheckinEligible("2026-03-14", "2026-03-15", 12)).toBe(true);
    });

    it("rejects retro check-in for same day (not retro)", () => {
      expect(isRetroCheckinEligible("2026-03-15", "2026-03-15", 9)).toBe(false);
    });
  });

  describe("getCheckinEligibility", () => {
    it("returns within_window when after reminder time", () => {
      const result = getCheckinEligibility({
        reminderTime: "21:00",
        pledgeDate: "2026-03-15",
        currentLocalDate: "2026-03-15",
        now: new Date(2026, 2, 15, 21, 30),
      });
      expect(result.allowed).toBe(true);
      expect(result.reason).toBe("within_window");
    });

    it("returns before_window when too early", () => {
      const result = getCheckinEligibility({
        reminderTime: "21:00",
        pledgeDate: "2026-03-15",
        currentLocalDate: "2026-03-15",
        now: new Date(2026, 2, 15, 14, 0),
      });
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe("before_window");
    });

    it("returns within_grace when after midnight but in grace", () => {
      const result = getCheckinEligibility({
        reminderTime: "23:00",
        pledgeDate: "2026-03-15",
        currentLocalDate: "2026-03-16",
        now: new Date(2026, 2, 16, 0, 30),
      });
      expect(result.allowed).toBe(true);
      expect(result.reason).toBe("within_grace");
    });

    it("returns retro_allowed for yesterday before cutoff", () => {
      const result = getCheckinEligibility({
        reminderTime: "21:00",
        pledgeDate: "2026-03-14",
        currentLocalDate: "2026-03-15",
        now: new Date(2026, 2, 15, 9, 0),
        currentLocalHour: 9,
      });
      expect(result.allowed).toBe(true);
      expect(result.reason).toBe("retro_allowed");
    });

    it("returns retro_expired for yesterday after cutoff", () => {
      const result = getCheckinEligibility({
        reminderTime: "21:00",
        pledgeDate: "2026-03-14",
        currentLocalDate: "2026-03-15",
        now: new Date(2026, 2, 15, 13, 0),
        currentLocalHour: 13,
      });
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe("retro_expired");
    });

    it("returns wrong_day for dates more than 1 day apart", () => {
      const result = getCheckinEligibility({
        reminderTime: "21:00",
        pledgeDate: "2026-03-13",
        currentLocalDate: "2026-03-15",
        now: new Date(2026, 2, 15, 9, 0),
      });
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe("wrong_day");
    });
  });
});
