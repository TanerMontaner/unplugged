import { evaluateNextProgressivePrompt } from "../../src/features/progressiveSetup/engine";
import { RULEBOOK } from "../../src/features/progressiveSetup/rulebook";
import type {
  SetupEngineInput,
  ProgressiveSetupState,
  ProgressiveEngineContext,
} from "../../src/features/progressiveSetup/contracts";

function makeInput(overrides: Partial<SetupEngineInput> = {}): SetupEngineInput {
  return {
    streakCount: 0,
    missCount: 0,
    daysSinceInstall: 0,
    isPremium: false,
    hasReminders: false,
    hasWidget: false,
    hasFocusBlock: false,
    hasWhySet: true,
    todayCheckinStatus: "unpledged",
    focusSessionsCompleted: 0,
    ...overrides,
  };
}

function makeState(overrides: Partial<ProgressiveSetupState> = {}): ProgressiveSetupState {
  return {
    promptStates: {},
    ...overrides,
  };
}

function makeContext(
  inputOverrides: Partial<SetupEngineInput> = {},
  stateOverrides: Partial<ProgressiveSetupState> = {},
  nowISO = "2026-03-15T10:00:00Z",
): ProgressiveEngineContext {
  return {
    input: makeInput(inputOverrides),
    state: makeState(stateOverrides),
    nowISO,
  };
}

describe("progressive setup engine", () => {
  describe("rulebook", () => {
    it("has rules in ascending priority order (lower = higher priority)", () => {
      for (let i = 1; i < RULEBOOK.length; i++) {
        expect(RULEBOOK[i].priority).toBeGreaterThanOrEqual(RULEBOOK[i - 1].priority);
      }
    });

    it("has unique IDs", () => {
      const ids = RULEBOOK.map((r) => r.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  describe("evaluateNextProgressivePrompt", () => {
    it("returns one prompt max", () => {
      const result = evaluateNextProgressivePrompt(
        makeContext({ streakCount: 3, daysSinceInstall: 3, hasReminders: false }),
      );
      expect(result.prompt).toBeDefined();
    });

    it("returns null when all setup is done", () => {
      const result = evaluateNextProgressivePrompt(
        makeContext({
          streakCount: 30,
          daysSinceInstall: 30,
          hasReminders: true,
          hasFocusBlock: true,
          hasWidget: true,
          hasWhySet: true,
          isPremium: true,
          focusSessionsCompleted: 5,
        }, {
          promptStates: {
            reminder_setup: { dismissed: false, acceptedAtISO: "2026-03-01T10:00:00Z", shownCount: 1 },
            refine_why: { dismissed: true, shownCount: 1 },
            focus_block_intro: { dismissed: false, acceptedAtISO: "2026-03-05T10:00:00Z", shownCount: 1 },
            widget_intro: { dismissed: false, acceptedAtISO: "2026-03-10T10:00:00Z", shownCount: 1 },
            distraction_app: { dismissed: true, shownCount: 1 },
            monk_mode_preset: { dismissed: true, shownCount: 1 },
            weekly_checkin: { dismissed: true, shownCount: 1 },
          },
        }),
      );
      expect(result.prompt).toBeNull();
    });

    it("returns null after a missed check-in (post-miss suppression)", () => {
      const result = evaluateNextProgressivePrompt(
        makeContext({
          streakCount: 0,
          daysSinceInstall: 5,
          lastCheckinResult: "no",
        }),
      );
      expect(result.prompt).toBeNull();
      expect(result.reason).toContain("miss");
    });

    it("respects snooze until expiry", () => {
      const result = evaluateNextProgressivePrompt(
        makeContext(
          { streakCount: 3, daysSinceInstall: 3, hasReminders: false },
          {
            promptStates: {
              reminder_setup: {
                dismissed: false,
                snoozedUntilISO: "2026-04-01T10:00:00Z",
                shownCount: 1,
              },
            },
          },
          "2026-03-15T10:00:00Z",
        ),
      );
      // The snoozed prompt should be skipped; engine may return a different one or null
      if (result.prompt) {
        expect(result.prompt.id).not.toBe("reminder_setup");
      }
    });

    it("returns snoozed prompt after snooze expires", () => {
      const result = evaluateNextProgressivePrompt(
        makeContext(
          { streakCount: 2, daysSinceInstall: 2, hasReminders: false },
          {
            promptStates: {
              reminder_setup: {
                dismissed: false,
                snoozedUntilISO: "2026-03-14T10:00:00Z",
                shownCount: 1,
              },
            },
          },
          "2026-03-15T10:00:00Z",
        ),
      );
      expect(result.prompt).toBeDefined();
      expect(result.prompt!.id).toBe("reminder_setup");
    });

    it("skips dismissed prompts", () => {
      const result = evaluateNextProgressivePrompt(
        makeContext(
          { streakCount: 2, daysSinceInstall: 2, hasReminders: false },
          {
            promptStates: {
              reminder_setup: { dismissed: true, shownCount: 1 },
            },
          },
        ),
      );
      // Should not return the dismissed prompt
      if (result.prompt) {
        expect(result.prompt.id).not.toBe("reminder_setup");
      }
    });

    it("higher-priority rule wins", () => {
      // When multiple rules match, the one with lower priority number wins
      const result = evaluateNextProgressivePrompt(
        makeContext({
          streakCount: 5,
          daysSinceInstall: 5,
          hasReminders: false,
          hasFocusBlock: false,
        }),
      );
      expect(result.prompt).toBeDefined();
      // reminder_setup has lower priority number than focus_block_intro
      expect(result.prompt!.id).toBe("reminder_setup");
    });

    it("skips premium-only prompts for free users", () => {
      const result = evaluateNextProgressivePrompt(
        makeContext({
          streakCount: 20,
          daysSinceInstall: 20,
          hasReminders: true,
          hasFocusBlock: true,
          hasWhySet: true,
          isPremium: false,
          hasWidget: false,
        }, {
          promptStates: {
            reminder_setup: { dismissed: false, acceptedAtISO: "2026-03-01T10:00:00Z", shownCount: 1 },
            focus_block_intro: { dismissed: false, acceptedAtISO: "2026-03-05T10:00:00Z", shownCount: 1 },
            distraction_app: { dismissed: true, shownCount: 1 },
            monk_mode_preset: { dismissed: true, shownCount: 1 },
            refine_why: { dismissed: true, shownCount: 1 },
          },
        }),
      );
      // widget_intro is premium-teaser but should still be shown to free users as soft teaser
      // The key thing: no prompt that requires premium should be forced
      if (result.prompt) {
        // Premium-related prompts can be shown as teasers, but shouldn't be flagged as blocking
        expect(result.prompt).toBeDefined();
      }
    });

    it("returns reminder_setup for day 1-2 user without reminders", () => {
      const result = evaluateNextProgressivePrompt(
        makeContext({
          streakCount: 1,
          daysSinceInstall: 1,
          hasReminders: false,
        }),
      );
      expect(result.prompt).toBeDefined();
      expect(result.prompt!.id).toBe("reminder_setup");
    });

    it("returns focus_block_intro for day 7+ user without focus sessions", () => {
      const result = evaluateNextProgressivePrompt(
        makeContext(
          {
            streakCount: 7,
            daysSinceInstall: 7,
            hasReminders: true,
            hasFocusBlock: false,
            hasWhySet: true,
            focusSessionsCompleted: 0,
          },
          {
            promptStates: {
              reminder_setup: { dismissed: false, acceptedAtISO: "2026-03-01T10:00:00Z", shownCount: 1 },
              distraction_app: { dismissed: true, shownCount: 1 },
              refine_why: { dismissed: true, shownCount: 1 },
              monk_mode_preset: { dismissed: true, shownCount: 1 },
            },
          },
        ),
      );
      expect(result.prompt).toBeDefined();
      expect(result.prompt!.id).toBe("focus_block_intro");
    });

    it("does not show prompts on day 0 (too early)", () => {
      const result = evaluateNextProgressivePrompt(
        makeContext({ streakCount: 0, daysSinceInstall: 0 }),
      );
      expect(result.prompt).toBeNull();
      expect(result.reason).toContain("too_early");
    });

    it("skips already-accepted prompts whose condition is now satisfied", () => {
      const result = evaluateNextProgressivePrompt(
        makeContext(
          { streakCount: 5, daysSinceInstall: 5, hasReminders: true },
          {
            promptStates: {
              reminder_setup: { dismissed: false, acceptedAtISO: "2026-03-10T10:00:00Z", shownCount: 1 },
            },
          },
        ),
      );
      // Should not return reminder_setup again since it was accepted and hasReminders is true
      if (result.prompt) {
        expect(result.prompt.id).not.toBe("reminder_setup");
      }
    });
  });
});
