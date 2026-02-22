/**
 * Insights aggregation engine tests.
 * Validates pure aggregation, sparse data handling, and time range filtering.
 */
import {
  aggregateCheckinSuccessRate,
  aggregateTriggerBreakdown,
  aggregateWeeklyPattern,
  aggregateFocusCompletionRate,
  buildInsightsSnapshot,
} from "../../src/features/insights/aggregation";
import {
  filterRecordsByRange,
  groupByWeekday,
  safePercentage,
} from "../../src/features/insights/segments";
import type { DailyCheckinRecord } from "../../src/types";
import type { InsightTimeRange } from "../../src/features/insights/contracts";

function makeCheckin(
  localDateKey: string,
  status: "checked_yes" | "checked_no" | "missed",
  trigger?: string,
): DailyCheckinRecord {
  return {
    localDateKey,
    pledgeText: "Test pledge",
    checkinStatus: status === "missed" ? "missed" : status,
    pledgedAtISO: `${localDateKey}T08:00:00Z`,
    checkinAtISO:
      status !== "missed" ? `${localDateKey}T21:00:00Z` : undefined,
    triggerCategory: trigger,
  };
}

describe("insights segments", () => {
  describe("filterRecordsByRange", () => {
    const records = [
      makeCheckin("2026-03-01", "checked_yes"),
      makeCheckin("2026-03-08", "checked_yes"),
      makeCheckin("2026-03-10", "checked_no", "social_media"),
      makeCheckin("2026-03-14", "checked_yes"),
      makeCheckin("2026-03-15", "checked_yes"),
    ];

    it("filters to 7-day range", () => {
      const filtered = filterRecordsByRange(records, "7d", "2026-03-15");
      expect(filtered.length).toBe(4); // 03-08, 03-10, 03-14, 03-15 (within 7 days of 03-15)
    });

    it("filters to 30-day range", () => {
      const filtered = filterRecordsByRange(records, "30d", "2026-03-15");
      expect(filtered.length).toBe(5);
    });

    it("returns empty for no records", () => {
      const filtered = filterRecordsByRange([], "7d", "2026-03-15");
      expect(filtered.length).toBe(0);
    });
  });

  describe("groupByWeekday", () => {
    it("groups records by day of week", () => {
      const records = [
        makeCheckin("2026-03-09", "checked_yes"), // Monday
        makeCheckin("2026-03-10", "checked_yes"), // Tuesday
        makeCheckin("2026-03-16", "checked_yes"), // Monday
      ];
      const grouped = groupByWeekday(records);
      expect(grouped[1]).toHaveLength(2); // Monday = 1
      expect(grouped[2]).toHaveLength(1); // Tuesday = 2
    });
  });

  describe("safePercentage", () => {
    it("computes percentage", () => {
      expect(safePercentage(3, 10)).toBe(30);
    });

    it("returns 0 for zero total", () => {
      expect(safePercentage(5, 0)).toBe(0);
    });

    it("caps at 100", () => {
      expect(safePercentage(15, 10)).toBe(100);
    });
  });
});

describe("insights aggregation", () => {
  const records: DailyCheckinRecord[] = [
    makeCheckin("2026-03-09", "checked_yes"),
    makeCheckin("2026-03-10", "checked_no", "social_media"),
    makeCheckin("2026-03-11", "checked_yes"),
    makeCheckin("2026-03-12", "checked_yes"),
    makeCheckin("2026-03-13", "checked_no", "boredom"),
    makeCheckin("2026-03-14", "checked_yes"),
    makeCheckin("2026-03-15", "checked_yes"),
  ];

  describe("aggregateCheckinSuccessRate", () => {
    it("calculates success rate correctly", () => {
      const result = aggregateCheckinSuccessRate(records);
      // 5 yes out of 7 total
      expect(result.successRate).toBe(71); // Math.round(5/7*100)
      expect(result.totalCheckins).toBe(7);
      expect(result.successCount).toBe(5);
    });

    it("returns insufficient_data for empty records", () => {
      const result = aggregateCheckinSuccessRate([]);
      expect(result.status).toBe("insufficient_data");
    });

    it("returns insufficient_data for fewer than 3 records", () => {
      const result = aggregateCheckinSuccessRate([
        makeCheckin("2026-03-15", "checked_yes"),
        makeCheckin("2026-03-14", "checked_yes"),
      ]);
      expect(result.status).toBe("insufficient_data");
    });
  });

  describe("aggregateTriggerBreakdown", () => {
    it("groups triggers by category", () => {
      const result = aggregateTriggerBreakdown(records);
      expect(result.status).toBe("ok");
      expect(result.triggers).toBeDefined();
      const sm = result.triggers!.find((t) => t.category === "social_media");
      expect(sm).toBeDefined();
      expect(sm!.count).toBe(1);
    });

    it("returns sorted by count descending", () => {
      const moreRecords = [
        ...records,
        makeCheckin("2026-03-08", "checked_no", "social_media"),
        makeCheckin("2026-03-07", "checked_no", "social_media"),
      ];
      const result = aggregateTriggerBreakdown(moreRecords);
      expect(result.triggers![0].category).toBe("social_media");
    });

    it("returns insufficient_data when no missed checkins", () => {
      const allYes = [
        makeCheckin("2026-03-14", "checked_yes"),
        makeCheckin("2026-03-15", "checked_yes"),
      ];
      const result = aggregateTriggerBreakdown(allYes);
      expect(result.status).toBe("insufficient_data");
    });
  });

  describe("aggregateWeeklyPattern", () => {
    it("finds the best day of the week", () => {
      const result = aggregateWeeklyPattern(records);
      expect(result.status).toBe("ok");
      expect(result.bestDay).toBeDefined();
      // bestDay should be a number 0-6
      expect(result.bestDay!).toBeGreaterThanOrEqual(0);
      expect(result.bestDay!).toBeLessThanOrEqual(6);
    });

    it("returns insufficient_data for sparse records", () => {
      const result = aggregateWeeklyPattern([
        makeCheckin("2026-03-15", "checked_yes"),
      ]);
      expect(result.status).toBe("insufficient_data");
    });
  });

  describe("aggregateFocusCompletionRate", () => {
    it("computes focus session completion rate", () => {
      const sessions = [
        { status: "completed" as const },
        { status: "completed" as const },
        { status: "cancelled" as const },
      ];
      const result = aggregateFocusCompletionRate(sessions);
      expect(result.status).toBe("ok");
      expect(result.completionRate).toBe(67); // 2/3 rounded
    });

    it("returns insufficient_data for no sessions", () => {
      const result = aggregateFocusCompletionRate([]);
      expect(result.status).toBe("insufficient_data");
    });
  });

  describe("buildInsightsSnapshot", () => {
    it("builds a deterministic snapshot", () => {
      const snapshot = buildInsightsSnapshot({
        checkins: records,
        focusSessions: [],
        referenceDate: "2026-03-15",
        range: "7d",
      });
      expect(snapshot.range).toBe("7d");
      expect(snapshot.checkinSuccess).toBeDefined();
      expect(snapshot.version).toBe(1);
    });

    it("handles empty data without crashing", () => {
      const snapshot = buildInsightsSnapshot({
        checkins: [],
        focusSessions: [],
        referenceDate: "2026-03-15",
        range: "30d",
      });
      expect(snapshot.checkinSuccess.status).toBe("insufficient_data");
      expect(snapshot.triggerBreakdown.status).toBe("insufficient_data");
    });
  });
});
