/**
 * Insights screen state tests.
 * Validates 4 screen states and data flow from aggregation snapshot.
 */
import {
  resolveInsightsScreenState,
  type InsightsScreenState,
} from "../../src/features/insights/screenState";
import { buildInsightsSnapshot } from "../../src/features/insights/aggregation";
import type { DailyCheckinRecord } from "../../src/types";

function makeCheckin(
  localDateKey: string,
  status: "checked_yes" | "checked_no",
  trigger?: string,
): DailyCheckinRecord {
  return {
    localDateKey,
    pledgeText: "Test",
    checkinStatus: status,
    triggerCategory: trigger,
  };
}

const sufficientRecords: DailyCheckinRecord[] = [
  makeCheckin("2026-03-09", "checked_yes"),
  makeCheckin("2026-03-10", "checked_no", "social_media"),
  makeCheckin("2026-03-11", "checked_yes"),
  makeCheckin("2026-03-12", "checked_yes"),
  makeCheckin("2026-03-13", "checked_no", "boredom"),
  makeCheckin("2026-03-14", "checked_yes"),
  makeCheckin("2026-03-15", "checked_yes"),
];

describe("insights screen states", () => {
  it("returns premium_full when premium with enough data", () => {
    const snapshot = buildInsightsSnapshot({
      checkins: sufficientRecords,
      focusSessions: [],
      referenceDate: "2026-03-15",
      range: "7d",
    });

    const state = resolveInsightsScreenState({
      isPremium: true,
      snapshot,
    });

    expect(state).toBe("premium_full");
  });

  it("returns premium_insufficient when premium with no data", () => {
    const snapshot = buildInsightsSnapshot({
      checkins: [],
      focusSessions: [],
      referenceDate: "2026-03-15",
      range: "7d",
    });

    const state = resolveInsightsScreenState({
      isPremium: true,
      snapshot,
    });

    expect(state).toBe("premium_insufficient");
  });

  it("returns free_teaser when not premium", () => {
    const snapshot = buildInsightsSnapshot({
      checkins: sufficientRecords,
      focusSessions: [],
      referenceDate: "2026-03-15",
      range: "7d",
    });

    const state = resolveInsightsScreenState({
      isPremium: false,
      snapshot,
    });

    expect(state).toBe("free_teaser");
  });

  it("returns error when snapshot is null", () => {
    const state = resolveInsightsScreenState({
      isPremium: true,
      snapshot: null,
    });

    expect(state).toBe("error");
  });
});
