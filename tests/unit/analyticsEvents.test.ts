/**
 * Analytics event catalog tests.
 * Validates canonical event names, typed payloads, and rejection of unknowns.
 */
import {
  ANALYTICS_EVENTS,
  createAnalyticsEvent,
  validateAnalyticsPayload,
  type AnalyticsEventName,
} from "../../src/core/analytics/events";

describe("analytics event catalog", () => {
  describe("event name constants", () => {
    it("exports all required event names", () => {
      const requiredEvents: AnalyticsEventName[] = [
        "app_opened",
        "onboarding_step_viewed",
        "onboarding_completed",
        "why_created",
        "why_updated",
        "pledge_taken",
        "evening_checkin_submitted",
        "streak_updated",
        "retro_checkin_prompt_shown",
        "milestones_viewed",
        "milestone_share_initiated",
        "progressive_prompt_shown",
        "progressive_prompt_accepted",
        "progressive_prompt_snoozed",
        "progressive_prompt_dismissed",
        "focus_block_started",
        "focus_block_completed",
        "focus_block_interrupted",
        "paywall_shown",
        "paywall_closed",
        "trial_started",
        "purchase_completed",
        "purchase_failed",
        "purchase_restored",
        "widget_opened",
        "widget_unlock_viewed",
        "widget_payload_updated",
        "settings_viewed",
        "settings_updated",
        "analytics_opt_in_changed",
        "feedback_submitted",
      ];

      requiredEvents.forEach((name) => {
        expect(ANALYTICS_EVENTS).toHaveProperty(name);
      });
    });

    it("event name values match their keys", () => {
      Object.entries(ANALYTICS_EVENTS).forEach(([key, value]) => {
        expect(value).toBe(key);
      });
    });
  });

  describe("createAnalyticsEvent", () => {
    it("creates a valid event with known name and payload", () => {
      const event = createAnalyticsEvent("pledge_taken", {
        localDate: "2026-03-15",
      });
      expect(event.eventName).toBe("pledge_taken");
      expect(event.properties).toEqual({ localDate: "2026-03-15" });
      expect(event.eventVersion).toBe(1);
    });

    it("creates event with empty properties", () => {
      const event = createAnalyticsEvent("app_opened", {});
      expect(event.eventName).toBe("app_opened");
      expect(event.properties).toEqual({});
    });
  });

  describe("validateAnalyticsPayload", () => {
    it("validates known event with correct payload", () => {
      expect(() =>
        validateAnalyticsPayload("pledge_taken", { localDate: "2026-03-15" }),
      ).not.toThrow();
    });

    it("validates event with empty properties when allowed", () => {
      expect(() =>
        validateAnalyticsPayload("app_opened", {}),
      ).not.toThrow();
    });

    it("rejects unknown event names", () => {
      expect(() =>
        validateAnalyticsPayload(
          "made_up_event" as AnalyticsEventName,
          {},
        ),
      ).toThrow();
    });

    it("validates focus block event payload", () => {
      expect(() =>
        validateAnalyticsPayload("focus_block_started", {
          presetId: "focus_90",
          targetMinutes: 90,
        }),
      ).not.toThrow();
    });

    it("validates evening checkin event payload", () => {
      expect(() =>
        validateAnalyticsPayload("evening_checkin_submitted", {
          answer: "yes",
          streakCount: 5,
        }),
      ).not.toThrow();
    });
  });
});
