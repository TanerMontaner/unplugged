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
import type { FocusSession } from "../../src/types";

const preset90 = FREE_FOCUS_PRESETS.find((p) => p.minutes === 90)!;
const preset45 = FREE_FOCUS_PRESETS.find((p) => p.minutes === 45)!;
const preset25 = FREE_FOCUS_PRESETS.find((p) => p.minutes === 25)!;

function ctx(iso: string = "2026-03-15T10:00:00Z") {
  return { currentISO: iso };
}

describe("focus session engine", () => {
  describe("createFocusSession", () => {
    it("creates a session with the given preset", () => {
      const result = createFocusSession(preset90, ctx());
      expect(result.resultCode).toBe("ok");
      expect(result.nextSession.status).toBe("active");
      expect(result.nextSession.targetMinutes).toBe(90);
      expect(result.nextSession.modeId).toBe(preset90.id);
      expect(result.nextSession.targetKind).toBe("time");
      expect(result.nextSession.interruptionsCount).toBe(0);
      expect(result.nextSession.startedAtISO).toBe("2026-03-15T10:00:00Z");
      expect(result.nextSession.endedAtISO).toBeUndefined();
    });

    it("creates sessions with different presets", () => {
      const r45 = createFocusSession(preset45, ctx());
      expect(r45.nextSession.targetMinutes).toBe(45);
      const r25 = createFocusSession(preset25, ctx());
      expect(r25.nextSession.targetMinutes).toBe(25);
    });

    it("generates unique session IDs", () => {
      const s1 = createFocusSession(preset90, ctx());
      const s2 = createFocusSession(preset90, ctx());
      expect(s1.nextSession.id).not.toBe(s2.nextSession.id);
    });
  });

  describe("pauseFocusSession", () => {
    it("pauses an active session", () => {
      const { nextSession } = createFocusSession(preset90, ctx());
      const result = pauseFocusSession(nextSession, ctx("2026-03-15T10:05:00Z"));
      expect(result.resultCode).toBe("ok");
      expect(result.nextSession.status).toBe("paused");
    });

    it("rejects pausing a completed session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = completeFocusSession(nextSession, ctx("2026-03-15T11:30:00Z")).nextSession;
      const result = pauseFocusSession(nextSession, ctx("2026-03-15T11:31:00Z"));
      expect(result.resultCode).toBe("invalid_transition");
    });

    it("rejects pausing a cancelled session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = cancelFocusSession(nextSession, ctx("2026-03-15T10:05:00Z")).nextSession;
      const result = pauseFocusSession(nextSession, ctx("2026-03-15T10:06:00Z"));
      expect(result.resultCode).toBe("invalid_transition");
    });

    it("rejects pausing an already paused session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = pauseFocusSession(nextSession, ctx("2026-03-15T10:05:00Z")).nextSession;
      const result = pauseFocusSession(nextSession, ctx("2026-03-15T10:06:00Z"));
      expect(result.resultCode).toBe("invalid_transition");
    });
  });

  describe("resumeFocusSession", () => {
    it("resumes a paused session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = pauseFocusSession(nextSession, ctx("2026-03-15T10:05:00Z")).nextSession;
      const result = resumeFocusSession(nextSession, ctx("2026-03-15T10:10:00Z"));
      expect(result.resultCode).toBe("ok");
      expect(result.nextSession.status).toBe("active");
    });

    it("rejects resuming an active session", () => {
      const { nextSession } = createFocusSession(preset90, ctx());
      const result = resumeFocusSession(nextSession, ctx("2026-03-15T10:05:00Z"));
      expect(result.resultCode).toBe("invalid_transition");
    });

    it("rejects resuming a completed session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = completeFocusSession(nextSession, ctx("2026-03-15T11:30:00Z")).nextSession;
      const result = resumeFocusSession(nextSession, ctx("2026-03-15T11:31:00Z"));
      expect(result.resultCode).toBe("invalid_transition");
    });
  });

  describe("completeFocusSession", () => {
    it("completes an active session", () => {
      const { nextSession } = createFocusSession(preset90, ctx());
      const result = completeFocusSession(nextSession, ctx("2026-03-15T11:30:00Z"));
      expect(result.resultCode).toBe("ok");
      expect(result.nextSession.status).toBe("completed");
      expect(result.nextSession.endedAtISO).toBe("2026-03-15T11:30:00Z");
    });

    it("completes a paused session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = pauseFocusSession(nextSession, ctx("2026-03-15T10:05:00Z")).nextSession;
      const result = completeFocusSession(nextSession, ctx("2026-03-15T10:10:00Z"));
      expect(result.resultCode).toBe("ok");
      expect(result.nextSession.status).toBe("completed");
    });

    it("rejects completing a cancelled session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = cancelFocusSession(nextSession, ctx("2026-03-15T10:05:00Z")).nextSession;
      const result = completeFocusSession(nextSession, ctx("2026-03-15T10:06:00Z"));
      expect(result.resultCode).toBe("invalid_transition");
    });

    it("rejects completing an already completed session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = completeFocusSession(nextSession, ctx("2026-03-15T11:30:00Z")).nextSession;
      const result = completeFocusSession(nextSession, ctx("2026-03-15T11:31:00Z"));
      expect(result.resultCode).toBe("invalid_transition");
    });
  });

  describe("cancelFocusSession", () => {
    it("cancels an active session", () => {
      const { nextSession } = createFocusSession(preset90, ctx());
      const result = cancelFocusSession(nextSession, ctx("2026-03-15T10:05:00Z"));
      expect(result.resultCode).toBe("ok");
      expect(result.nextSession.status).toBe("cancelled");
      expect(result.nextSession.endedAtISO).toBe("2026-03-15T10:05:00Z");
    });

    it("cancels a paused session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = pauseFocusSession(nextSession, ctx("2026-03-15T10:05:00Z")).nextSession;
      const result = cancelFocusSession(nextSession, ctx("2026-03-15T10:10:00Z"));
      expect(result.resultCode).toBe("ok");
      expect(result.nextSession.status).toBe("cancelled");
    });

    it("rejects cancelling a completed session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = completeFocusSession(nextSession, ctx("2026-03-15T11:30:00Z")).nextSession;
      const result = cancelFocusSession(nextSession, ctx("2026-03-15T11:31:00Z"));
      expect(result.resultCode).toBe("invalid_transition");
    });

    it("rejects cancelling an already cancelled session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = cancelFocusSession(nextSession, ctx("2026-03-15T10:05:00Z")).nextSession;
      const result = cancelFocusSession(nextSession, ctx("2026-03-15T10:06:00Z"));
      expect(result.resultCode).toBe("invalid_transition");
    });
  });

  describe("recordFocusInterruption", () => {
    it("increments interruption count on active session", () => {
      const { nextSession } = createFocusSession(preset90, ctx());
      const r1 = recordFocusInterruption(nextSession, ctx("2026-03-15T10:15:00Z"));
      expect(r1.resultCode).toBe("ok");
      expect(r1.nextSession.interruptionsCount).toBe(1);
      const r2 = recordFocusInterruption(r1.nextSession, ctx("2026-03-15T10:30:00Z"));
      expect(r2.nextSession.interruptionsCount).toBe(2);
    });

    it("increments interruption count on paused session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = pauseFocusSession(nextSession, ctx("2026-03-15T10:05:00Z")).nextSession;
      const result = recordFocusInterruption(nextSession, ctx("2026-03-15T10:06:00Z"));
      expect(result.resultCode).toBe("ok");
      expect(result.nextSession.interruptionsCount).toBe(1);
    });

    it("rejects recording interruption on completed session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = completeFocusSession(nextSession, ctx("2026-03-15T11:30:00Z")).nextSession;
      const result = recordFocusInterruption(nextSession, ctx("2026-03-15T11:31:00Z"));
      expect(result.resultCode).toBe("invalid_transition");
    });

    it("rejects recording interruption on cancelled session", () => {
      let { nextSession } = createFocusSession(preset90, ctx());
      nextSession = cancelFocusSession(nextSession, ctx("2026-03-15T10:05:00Z")).nextSession;
      const result = recordFocusInterruption(nextSession, ctx("2026-03-15T10:06:00Z"));
      expect(result.resultCode).toBe("invalid_transition");
    });
  });

  describe("getFocusSessionStatus", () => {
    it("returns elapsed and remaining for active session", () => {
      const { nextSession } = createFocusSession(preset90, ctx("2026-03-15T10:00:00Z"));
      const status = getFocusSessionStatus(nextSession, ctx("2026-03-15T10:30:00Z"));
      expect(status.elapsedMinutes).toBe(30);
      expect(status.remainingMinutes).toBe(60);
      expect(status.isExpired).toBe(false);
    });

    it("returns expired when time exceeded", () => {
      const { nextSession } = createFocusSession(preset25, ctx("2026-03-15T10:00:00Z"));
      const status = getFocusSessionStatus(nextSession, ctx("2026-03-15T10:30:00Z"));
      expect(status.remainingMinutes).toBe(0);
      expect(status.isExpired).toBe(true);
    });

    it("returns zero remaining for completed session", () => {
      let { nextSession } = createFocusSession(preset90, ctx("2026-03-15T10:00:00Z"));
      nextSession = completeFocusSession(nextSession, ctx("2026-03-15T11:30:00Z")).nextSession;
      const status = getFocusSessionStatus(nextSession, ctx("2026-03-15T11:35:00Z"));
      expect(status.remainingMinutes).toBe(0);
    });
  });

  describe("pause/resume flow", () => {
    it("handles full pause/resume/complete flow", () => {
      let { nextSession: session } = createFocusSession(preset90, ctx("2026-03-15T10:00:00Z"));
      expect(session.status).toBe("active");

      session = pauseFocusSession(session, ctx("2026-03-15T10:30:00Z")).nextSession;
      expect(session.status).toBe("paused");

      session = resumeFocusSession(session, ctx("2026-03-15T10:35:00Z")).nextSession;
      expect(session.status).toBe("active");

      session = recordFocusInterruption(session, ctx("2026-03-15T11:00:00Z")).nextSession;
      expect(session.interruptionsCount).toBe(1);

      session = completeFocusSession(session, ctx("2026-03-15T11:30:00Z")).nextSession;
      expect(session.status).toBe("completed");
      expect(session.endedAtISO).toBe("2026-03-15T11:30:00Z");
    });
  });

  describe("presets", () => {
    it("has 90-minute as recommended default", () => {
      const recommended = FREE_FOCUS_PRESETS.find((p) => p.id === "focus_90");
      expect(recommended).toBeDefined();
      expect(recommended!.minutes).toBe(90);
    });

    it("has all three free presets", () => {
      expect(FREE_FOCUS_PRESETS).toHaveLength(3);
      const minutes = FREE_FOCUS_PRESETS.map((p) => p.minutes);
      expect(minutes).toContain(25);
      expect(minutes).toContain(45);
      expect(minutes).toContain(90);
    });

    it("all free presets are non-premium", () => {
      FREE_FOCUS_PRESETS.forEach((p) => {
        expect(p.isPremium).toBe(false);
      });
    });

    it("all presets have time target kind", () => {
      FREE_FOCUS_PRESETS.forEach((p) => {
        expect(p.targetKind).toBe("time");
      });
    });
  });
});
