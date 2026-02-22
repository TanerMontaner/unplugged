/**
 * Insights feature contracts.
 * Types only — no implementation.
 */

export type InsightTimeRange = "7d" | "30d" | "90d";

export type InsightStatus = "ok" | "insufficient_data";

export type CheckinSuccessResult = {
  status: InsightStatus;
  successRate: number;
  totalCheckins: number;
  successCount: number;
};

export type TriggerBreakdownItem = {
  category: string;
  count: number;
  percentage: number;
};

export type TriggerBreakdownResult = {
  status: InsightStatus;
  triggers?: TriggerBreakdownItem[];
};

export type WeeklyPatternResult = {
  status: InsightStatus;
  bestDay?: number; // 0=Sunday, 1=Monday, ...
  worstDay?: number;
  daySuccessRates?: number[]; // [Sun, Mon, ..., Sat]
};

export type FocusCompletionResult = {
  status: InsightStatus;
  completionRate?: number;
  totalSessions?: number;
  completedSessions?: number;
};

export type InsightsSnapshot = {
  version: 1;
  range: InsightTimeRange;
  generatedAtISO: string;
  checkinSuccess: CheckinSuccessResult;
  triggerBreakdown: TriggerBreakdownResult;
  weeklyPattern: WeeklyPatternResult;
  focusCompletion: FocusCompletionResult;
  copyKeys: string[];
};

export type InsightsInput = {
  checkins: { localDateKey: string; checkinStatus: string; triggerCategory?: string }[];
  focusSessions: { status: string }[];
  referenceDate: string;
  range: InsightTimeRange;
};
