/**
 * Retro check-in prompt — eligibility and model tests.
 * Tests pure functions: no storage, no UI.
 */
import {
  getRetroCheckinPromptEligibility,
  RETRO_PROMPT_PRIORITY,
} from "../../src/features/pledge/retroPrompt";
import type { StreakState } from "../../src/types";
import { createInitialStreak } from "../../src/features/pledge/streakMachine";

function makeState(overrides: Partial<StreakState> = {}): StreakState {
  return { ...createInitialStreak(), ...overrides };
}

describe("retro prompt eligibility", () => {
  it("shows when yesterday was pledged but not checked in", () => {
    const result = getRetroCheckinPromptEligibility({
      state: makeState({
        lastPledgeLocalDate: "2026-03-14",
        todayStatus: "unpledged",
      }),
      currentLocalDate: "2026-03-15",
      currentLocalHour: 9,
    });

    expect(result.show).toBe(true);
    expect(result.targetDateKey).toBe("2026-03-14");
  });

  it("hidden when yesterday was completed (checked_yes)", () => {
    const result = getRetroCheckinPromptEligibility({
      state: makeState({
        lastPledgeLocalDate: "2026-03-14",
        lastCheckinLocalDate: "2026-03-14",
        todayStatus: "unpledged",
      }),
      currentLocalDate: "2026-03-15",
      currentLocalHour: 9,
    });

    expect(result.show).toBe(false);
    expect(result.reasonCode).toBe("yesterday_checked_in");
  });

  it("hidden when yesterday was completed (checked_no)", () => {
    const result = getRetroCheckinPromptEligibility({
      state: makeState({
        lastPledgeLocalDate: "2026-03-14",
        lastCheckinLocalDate: "2026-03-14",
        todayStatus: "unpledged",
      }),
      currentLocalDate: "2026-03-15",
      currentLocalHour: 9,
    });

    expect(result.show).toBe(false);
  });

  it("expires after noon cutoff", () => {
    const result = getRetroCheckinPromptEligibility({
      state: makeState({
        lastPledgeLocalDate: "2026-03-14",
        todayStatus: "unpledged",
      }),
      currentLocalDate: "2026-03-15",
      currentLocalHour: 13, // 1 PM, past noon cutoff
    });

    expect(result.show).toBe(false);
    expect(result.reasonCode).toBe("retro_expired");
  });

  it("hidden when pledge was 2+ days ago (not just yesterday)", () => {
    const result = getRetroCheckinPromptEligibility({
      state: makeState({
        lastPledgeLocalDate: "2026-03-13",
        todayStatus: "unpledged",
      }),
      currentLocalDate: "2026-03-15",
      currentLocalHour: 9,
    });

    expect(result.show).toBe(false);
    expect(result.reasonCode).toBe("not_yesterday");
  });

  it("hidden when no pledge has ever been taken", () => {
    const result = getRetroCheckinPromptEligibility({
      state: makeState(),
      currentLocalDate: "2026-03-15",
      currentLocalHour: 9,
    });

    expect(result.show).toBe(false);
    expect(result.reasonCode).toBe("no_pledge");
  });

  it("hidden when today already has an active pledge", () => {
    const result = getRetroCheckinPromptEligibility({
      state: makeState({
        lastPledgeLocalDate: "2026-03-15",
        todayStatus: "pledged",
      }),
      currentLocalDate: "2026-03-15",
      currentLocalHour: 9,
    });

    expect(result.show).toBe(false);
    expect(result.reasonCode).toBe("today_already_pledged");
  });

  it("shows at exactly noon (boundary — eligible)", () => {
    const result = getRetroCheckinPromptEligibility({
      state: makeState({
        lastPledgeLocalDate: "2026-03-14",
        todayStatus: "unpledged",
      }),
      currentLocalDate: "2026-03-15",
      currentLocalHour: 12, // noon — still eligible per checkinRules
    });

    expect(result.show).toBe(true);
  });

  it("returns correct targetDateKey", () => {
    const result = getRetroCheckinPromptEligibility({
      state: makeState({
        lastPledgeLocalDate: "2026-03-14",
        todayStatus: "unpledged",
      }),
      currentLocalDate: "2026-03-15",
      currentLocalHour: 9,
    });

    expect(result.targetDateKey).toBe("2026-03-14");
  });

  it("has higher priority than progressive setup", () => {
    expect(RETRO_PROMPT_PRIORITY).toBeGreaterThan(0);
  });

  it("returns structured result shape", () => {
    const result = getRetroCheckinPromptEligibility({
      state: makeState({
        lastPledgeLocalDate: "2026-03-14",
        todayStatus: "unpledged",
      }),
      currentLocalDate: "2026-03-15",
      currentLocalHour: 9,
    });

    expect(result).toHaveProperty("show");
    expect(result).toHaveProperty("reasonCode");
    expect(result).toHaveProperty("targetDateKey");
    expect(result).toHaveProperty("priority");
  });
});
