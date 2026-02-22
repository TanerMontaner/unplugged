import {
  createInitialStreak,
  takePledge,
  submitCheckin,
  advanceDay,
  applyMissedDayTransition,
  consumeFreezeToken,
} from "../../src/features/pledge/streakMachine";
import type { StreakActionContext } from "../../src/features/pledge/contracts";
import type { StreakState } from "../../src/types";

function ctx(localDate: string): StreakActionContext {
  return { currentLocalDate: localDate, currentISO: `${localDate}T12:00:00Z` };
}

describe("streak machine", () => {
  describe("createInitialStreak", () => {
    it("returns a valid initial state", () => {
      const state = createInitialStreak();
      expect(state.streakCount).toBe(0);
      expect(state.bestStreak).toBe(0);
      expect(state.todayStatus).toBe("unpledged");
      expect(state.freezeTokensRemaining).toBe(0);
      expect(state.version).toBe(1);
      expect(state.lastPledgeLocalDate).toBeUndefined();
      expect(state.lastCheckinLocalDate).toBeUndefined();
      expect(state.pendingRetroCheckinForDate).toBeUndefined();
      expect(state.graceWindowEndsAtISO).toBeUndefined();
    });
  });

  describe("takePledge", () => {
    it("takes pledge on a fresh state", () => {
      const state = createInitialStreak();
      const result = takePledge(state, ctx("2026-03-15"));
      expect(result.resultCode).toBe("ok");
      expect(result.nextState.todayStatus).toBe("pledged");
      expect(result.nextState.lastPledgeLocalDate).toBe("2026-03-15");
    });

    it("rejects duplicate pledge on same day", () => {
      const state = createInitialStreak();
      const first = takePledge(state, ctx("2026-03-15"));
      const second = takePledge(first.nextState, ctx("2026-03-15"));
      expect(second.resultCode).toBe("already_pledged");
      expect(second.nextState).toEqual(first.nextState);
    });

    it("allows pledge on a new day", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-15")).nextState;
      state = submitCheckin(state, ctx("2026-03-15"), "yes").nextState;
      state = advanceDay(state, ctx("2026-03-16"));
      const result = takePledge(state, ctx("2026-03-16"));
      expect(result.resultCode).toBe("ok");
      expect(result.nextState.todayStatus).toBe("pledged");
    });

    it("rejects pledge when already checked in", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-15")).nextState;
      state = submitCheckin(state, ctx("2026-03-15"), "yes").nextState;
      const result = takePledge(state, ctx("2026-03-15"));
      expect(result.resultCode).toBe("already_pledged");
    });
  });

  describe("submitCheckin", () => {
    it("check-in yes increments streak", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-15")).nextState;
      const result = submitCheckin(state, ctx("2026-03-15"), "yes");
      expect(result.resultCode).toBe("ok");
      expect(result.nextState.streakCount).toBe(1);
      expect(result.nextState.todayStatus).toBe("checked_yes");
      expect(result.nextState.lastCheckinLocalDate).toBe("2026-03-15");
    });

    it("check-in yes updates bestStreak", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-15")).nextState;
      const result = submitCheckin(state, ctx("2026-03-15"), "yes");
      expect(result.nextState.bestStreak).toBe(1);
      expect(result.meta?.bestStreakUpdated).toBe(true);
    });

    it("check-in no resets streak to zero", () => {
      let state = createInitialStreak();
      // Build a 2-day streak
      state = takePledge(state, ctx("2026-03-14")).nextState;
      state = submitCheckin(state, ctx("2026-03-14"), "yes").nextState;
      state = advanceDay(state, ctx("2026-03-15"));
      state = takePledge(state, ctx("2026-03-15")).nextState;
      state = submitCheckin(state, ctx("2026-03-15"), "yes").nextState;
      expect(state.streakCount).toBe(2);
      // Day 3: pledge + no
      state = advanceDay(state, ctx("2026-03-16"));
      state = takePledge(state, ctx("2026-03-16")).nextState;
      const result = submitCheckin(state, ctx("2026-03-16"), "no");
      expect(result.resultCode).toBe("ok");
      expect(result.nextState.streakCount).toBe(0);
      expect(result.nextState.todayStatus).toBe("checked_no");
    });

    it("check-in no preserves bestStreak", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-14")).nextState;
      state = submitCheckin(state, ctx("2026-03-14"), "yes").nextState;
      expect(state.bestStreak).toBe(1);
      state = advanceDay(state, ctx("2026-03-15"));
      state = takePledge(state, ctx("2026-03-15")).nextState;
      const result = submitCheckin(state, ctx("2026-03-15"), "no");
      expect(result.nextState.bestStreak).toBe(1);
    });

    it("rejects check-in without pledge", () => {
      const state = createInitialStreak();
      const result = submitCheckin(state, ctx("2026-03-15"), "yes");
      expect(result.resultCode).toBe("checkin_not_allowed");
      expect(result.nextState).toEqual(state);
    });

    it("rejects duplicate check-in (yes then yes)", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-15")).nextState;
      state = submitCheckin(state, ctx("2026-03-15"), "yes").nextState;
      const result = submitCheckin(state, ctx("2026-03-15"), "yes");
      expect(result.resultCode).toBe("already_checked_in");
    });

    it("rejects duplicate check-in (no then yes)", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-15")).nextState;
      state = submitCheckin(state, ctx("2026-03-15"), "no").nextState;
      const result = submitCheckin(state, ctx("2026-03-15"), "yes");
      expect(result.resultCode).toBe("already_checked_in");
    });

    it("reports milestone candidates in meta", () => {
      let state = createInitialStreak();
      // Build a 6-day streak, then day 7 should be a milestone
      for (let d = 1; d <= 6; d++) {
        const date = `2026-03-${String(d).padStart(2, "0")}`;
        state = advanceDay(state, ctx(date));
        state = takePledge(state, ctx(date)).nextState;
        state = submitCheckin(state, ctx(date), "yes").nextState;
      }
      expect(state.streakCount).toBe(6);
      state = advanceDay(state, ctx("2026-03-07"));
      state = takePledge(state, ctx("2026-03-07")).nextState;
      const result = submitCheckin(state, ctx("2026-03-07"), "yes");
      expect(result.nextState.streakCount).toBe(7);
      expect(result.meta?.milestoneReached).toBe(7);
    });

    it("streakChanged meta is true when streak increments", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-15")).nextState;
      const result = submitCheckin(state, ctx("2026-03-15"), "yes");
      expect(result.meta?.streakChanged).toBe(true);
    });

    it("streakChanged meta is true when streak resets", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-14")).nextState;
      state = submitCheckin(state, ctx("2026-03-14"), "yes").nextState;
      state = advanceDay(state, ctx("2026-03-15"));
      state = takePledge(state, ctx("2026-03-15")).nextState;
      const result = submitCheckin(state, ctx("2026-03-15"), "no");
      expect(result.meta?.streakChanged).toBe(true);
    });
  });

  describe("advanceDay", () => {
    it("resets todayStatus to unpledged", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-15")).nextState;
      state = submitCheckin(state, ctx("2026-03-15"), "yes").nextState;
      const advanced = advanceDay(state, ctx("2026-03-16"));
      expect(advanced.todayStatus).toBe("unpledged");
    });

    it("preserves streak count", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-15")).nextState;
      state = submitCheckin(state, ctx("2026-03-15"), "yes").nextState;
      const advanced = advanceDay(state, ctx("2026-03-16"));
      expect(advanced.streakCount).toBe(1);
    });
  });

  describe("applyMissedDayTransition", () => {
    it("resets streak when day was missed (no pledge, no check-in)", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-14")).nextState;
      state = submitCheckin(state, ctx("2026-03-14"), "yes").nextState;
      expect(state.streakCount).toBe(1);
      // Simulate missing day 15 entirely, now it's day 16
      const result = applyMissedDayTransition(state, ctx("2026-03-16"));
      expect(result.nextState.streakCount).toBe(0);
      expect(result.resultCode).toBe("ok");
    });

    it("preserves bestStreak on miss", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-14")).nextState;
      state = submitCheckin(state, ctx("2026-03-14"), "yes").nextState;
      expect(state.bestStreak).toBe(1);
      const result = applyMissedDayTransition(state, ctx("2026-03-16"));
      expect(result.nextState.bestStreak).toBe(1);
    });

    it("is a no-op if last check-in was yesterday (no gap)", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-15")).nextState;
      state = submitCheckin(state, ctx("2026-03-15"), "yes").nextState;
      const result = applyMissedDayTransition(state, ctx("2026-03-16"));
      expect(result.nextState.streakCount).toBe(1);
      expect(result.resultCode).toBe("ok");
    });
  });

  describe("consumeFreezeToken", () => {
    it("is a no-op when no tokens available", () => {
      const state = createInitialStreak();
      const result = consumeFreezeToken(state);
      expect(result.resultCode).toBe("no_tokens");
      expect(result.nextState).toEqual(state);
    });

    it("decrements token when available", () => {
      const state: StreakState = { ...createInitialStreak(), freezeTokensRemaining: 2 };
      const result = consumeFreezeToken(state);
      expect(result.resultCode).toBe("ok");
      expect(result.nextState.freezeTokensRemaining).toBe(1);
    });
  });

  describe("serialization", () => {
    it("round-trips through JSON correctly", () => {
      let state = createInitialStreak();
      state = takePledge(state, ctx("2026-03-15")).nextState;
      state = submitCheckin(state, ctx("2026-03-15"), "yes").nextState;
      const json = JSON.stringify(state);
      const parsed: StreakState = JSON.parse(json);
      expect(parsed.todayStatus).toBe("checked_yes");
      expect(parsed.streakCount).toBe(1);
      expect(parsed.bestStreak).toBe(1);
      expect(parsed.version).toBe(1);
    });
  });

  describe("multi-day scenarios", () => {
    it("builds a 7-day streak correctly", () => {
      let state = createInitialStreak();
      for (let d = 1; d <= 7; d++) {
        const date = `2026-03-${String(d).padStart(2, "0")}`;
        state = advanceDay(state, ctx(date));
        state = takePledge(state, ctx(date)).nextState;
        state = submitCheckin(state, ctx(date), "yes").nextState;
      }
      expect(state.streakCount).toBe(7);
      expect(state.bestStreak).toBe(7);
    });

    it("handles streak break and rebuild", () => {
      let state = createInitialStreak();
      // 3-day streak
      for (let d = 1; d <= 3; d++) {
        const date = `2026-03-${String(d).padStart(2, "0")}`;
        state = advanceDay(state, ctx(date));
        state = takePledge(state, ctx(date)).nextState;
        state = submitCheckin(state, ctx(date), "yes").nextState;
      }
      expect(state.streakCount).toBe(3);
      expect(state.bestStreak).toBe(3);
      // Day 4: miss
      state = advanceDay(state, ctx("2026-03-04"));
      state = takePledge(state, ctx("2026-03-04")).nextState;
      state = submitCheckin(state, ctx("2026-03-04"), "no").nextState;
      expect(state.streakCount).toBe(0);
      expect(state.bestStreak).toBe(3);
      // Rebuild 2-day streak
      for (let d = 5; d <= 6; d++) {
        const date = `2026-03-${String(d).padStart(2, "0")}`;
        state = advanceDay(state, ctx(date));
        state = takePledge(state, ctx(date)).nextState;
        state = submitCheckin(state, ctx(date), "yes").nextState;
      }
      expect(state.streakCount).toBe(2);
      expect(state.bestStreak).toBe(3); // best stays at 3
    });
  });
});
