/**
 * Focus Block screen state tests.
 * Verifies screen phase transitions, timer display logic, and interruption tracking.
 */
import {
  createFocusSession,
  pauseFocusSession,
  resumeFocusSession,
  completeFocusSession,
  cancelFocusSession,
  recordFocusInterruption,
  getFocusSessionStatus,
} from "../../src/features/focus/sessionEngine";
import { FREE_FOCUS_PRESETS } from "../../src/features/focus/focusModes";
import { SCIENCE_FACTS } from "../../src/core/constants/scienceFacts";
import { REPLACEMENT_IDEAS } from "../../src/features/focus/replacementIdeas";

const preset90 = FREE_FOCUS_PRESETS.find((p) => p.minutes === 90)!;
const preset25 = FREE_FOCUS_PRESETS.find((p) => p.minutes === 25)!;

function ctx(iso: string) {
  return { currentISO: iso };
}

describe("focus block screen states", () => {
  describe("screen phases", () => {
    it("starts in idle phase with preset selection", () => {
      // Before a session starts, user sees presets + why
      // This is a UI concern, but we validate the data is available
      expect(FREE_FOCUS_PRESETS.length).toBeGreaterThanOrEqual(3);
      const recommended = FREE_FOCUS_PRESETS.find((p) => p.isRecommended);
      expect(recommended).toBeDefined();
      expect(recommended!.minutes).toBe(90);
    });

    it("transitions to active phase on session start", () => {
      const result = createFocusSession(preset90, ctx("2026-03-15T10:00:00Z"));
      expect(result.nextSession.status).toBe("active");
    });

    it("transitions to paused phase on pause", () => {
      const { nextSession } = createFocusSession(preset90, ctx("2026-03-15T10:00:00Z"));
      const paused = pauseFocusSession(nextSession, ctx("2026-03-15T10:30:00Z"));
      expect(paused.nextSession.status).toBe("paused");
    });

    it("transitions back to active on resume", () => {
      let { nextSession } = createFocusSession(preset90, ctx("2026-03-15T10:00:00Z"));
      nextSession = pauseFocusSession(nextSession, ctx("2026-03-15T10:30:00Z")).nextSession;
      const resumed = resumeFocusSession(nextSession, ctx("2026-03-15T10:35:00Z"));
      expect(resumed.nextSession.status).toBe("active");
    });

    it("transitions to completed phase on complete", () => {
      const { nextSession } = createFocusSession(preset90, ctx("2026-03-15T10:00:00Z"));
      const completed = completeFocusSession(nextSession, ctx("2026-03-15T11:30:00Z"));
      expect(completed.nextSession.status).toBe("completed");
      expect(completed.nextSession.endedAtISO).toBeDefined();
    });
  });

  describe("timer display from timestamps", () => {
    it("calculates elapsed and remaining minutes from ISO timestamps", () => {
      const { nextSession } = createFocusSession(preset90, ctx("2026-03-15T10:00:00Z"));
      const status = getFocusSessionStatus(nextSession, ctx("2026-03-15T10:45:00Z"));
      expect(status.elapsedMinutes).toBe(45);
      expect(status.remainingMinutes).toBe(45);
      expect(status.isExpired).toBe(false);
    });

    it("uses timestamps for timer recovery (not in-memory timer)", () => {
      // Simulate app going to background and coming back
      const { nextSession } = createFocusSession(preset25, ctx("2026-03-15T10:00:00Z"));

      // "After backgrounding for 20 minutes"
      const status = getFocusSessionStatus(nextSession, ctx("2026-03-15T10:20:00Z"));
      expect(status.elapsedMinutes).toBe(20);
      expect(status.remainingMinutes).toBe(5);
      expect(status.isExpired).toBe(false);
    });

    it("shows expired when time exceeded after background", () => {
      const { nextSession } = createFocusSession(preset25, ctx("2026-03-15T10:00:00Z"));
      const status = getFocusSessionStatus(nextSession, ctx("2026-03-15T10:30:00Z"));
      expect(status.isExpired).toBe(true);
      expect(status.remainingMinutes).toBe(0);
    });
  });

  describe("interruption tracking for end screen", () => {
    it("tracks interruptions for end summary", () => {
      let { nextSession } = createFocusSession(preset90, ctx("2026-03-15T10:00:00Z"));
      nextSession = recordFocusInterruption(nextSession, ctx("2026-03-15T10:15:00Z")).nextSession;
      nextSession = recordFocusInterruption(nextSession, ctx("2026-03-15T10:30:00Z")).nextSession;
      nextSession = completeFocusSession(nextSession, ctx("2026-03-15T11:30:00Z")).nextSession;

      expect(nextSession.interruptionsCount).toBe(2);
      expect(nextSession.status).toBe("completed");
      expect(nextSession.endedAtISO).toBeDefined();
    });
  });

  describe("science facts source", () => {
    it("has approved science facts array", () => {
      expect(SCIENCE_FACTS.length).toBeGreaterThan(0);
    });

    it("all facts are non-empty strings", () => {
      SCIENCE_FACTS.forEach((fact) => {
        expect(typeof fact).toBe("string");
        expect(fact.length).toBeGreaterThan(0);
      });
    });

    it("no fact contains forbidden claims", () => {
      const forbidden = [
        "perfect for everyone",
        "brain resets exactly",
        "Harvard proved",
        "guaranteed",
        "proven to",
        "scientifically proven",
      ];
      SCIENCE_FACTS.forEach((fact) => {
        forbidden.forEach((phrase) => {
          expect(fact.toLowerCase()).not.toContain(phrase.toLowerCase());
        });
      });
    });
  });

  describe("replacement ideas", () => {
    it("has replacement ideas array", () => {
      expect(REPLACEMENT_IDEAS.length).toBeGreaterThan(0);
    });

    it("each idea has id and label", () => {
      REPLACEMENT_IDEAS.forEach((idea) => {
        expect(idea.id).toBeDefined();
        expect(idea.label).toBeDefined();
        expect(idea.label.length).toBeGreaterThan(0);
      });
    });
  });
});
