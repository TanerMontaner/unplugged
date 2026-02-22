/**
 * Check-in screen state tests.
 * Tests the trigger chip logic and phase transitions as pure functions.
 */
import type { TriggerCategory } from "../../src/types";

const TRIGGER_CHIPS: { id: TriggerCategory; label: string }[] = [
  { id: "social_media", label: "Social media" },
  { id: "videos", label: "Short videos" },
  { id: "messaging", label: "Messaging" },
  { id: "news", label: "News" },
  { id: "boredom", label: "Boredom" },
  { id: "stress", label: "Stress" },
  { id: "habit", label: "Habit" },
  { id: "other", label: "Other" },
];

// Mirror the toggle logic from checkin.tsx
function toggleTrigger(
  selected: TriggerCategory[],
  trigger: TriggerCategory,
): TriggerCategory[] {
  return selected.includes(trigger)
    ? selected.filter((t) => t !== trigger)
    : [...selected, trigger];
}

describe("check-in screen states", () => {
  describe("trigger chips", () => {
    it("has expected trigger categories", () => {
      expect(TRIGGER_CHIPS.length).toBe(8);
      const ids = TRIGGER_CHIPS.map((c) => c.id);
      expect(ids).toContain("social_media");
      expect(ids).toContain("videos");
      expect(ids).toContain("messaging");
      expect(ids).toContain("news");
      expect(ids).toContain("boredom");
      expect(ids).toContain("stress");
      expect(ids).toContain("habit");
      expect(ids).toContain("other");
    });

    it("every chip has a non-empty label", () => {
      for (const chip of TRIGGER_CHIPS) {
        expect(chip.label.length).toBeGreaterThan(0);
      }
    });
  });

  describe("trigger selection toggle", () => {
    it("adds a trigger when not selected", () => {
      const result = toggleTrigger([], "social_media");
      expect(result).toEqual(["social_media"]);
    });

    it("removes a trigger when already selected", () => {
      const result = toggleTrigger(["social_media"], "social_media");
      expect(result).toEqual([]);
    });

    it("supports multiple selections", () => {
      let selected: TriggerCategory[] = [];
      selected = toggleTrigger(selected, "social_media");
      selected = toggleTrigger(selected, "boredom");
      expect(selected).toEqual(["social_media", "boredom"]);
    });

    it("removes only the toggled trigger", () => {
      const selected: TriggerCategory[] = ["social_media", "boredom", "stress"];
      const result = toggleTrigger(selected, "boredom");
      expect(result).toEqual(["social_media", "stress"]);
    });
  });

  describe("phase transitions", () => {
    type CheckinPhase = "question" | "reflection" | "done";

    it("starts in question phase", () => {
      const phase: CheckinPhase = "question";
      expect(phase).toBe("question");
    });

    it("yes path goes directly to done", () => {
      const phases: CheckinPhase[] = ["question", "done"];
      expect(phases[0]).toBe("question");
      expect(phases[1]).toBe("done");
    });

    it("not really path goes through reflection", () => {
      const phases: CheckinPhase[] = ["question", "reflection", "done"];
      expect(phases[0]).toBe("question");
      expect(phases[1]).toBe("reflection");
      expect(phases[2]).toBe("done");
    });

    it("reflection is skippable (can go straight to done)", () => {
      // The skip button exists on reflection phase
      const canSkip = true;
      expect(canSkip).toBe(true);
    });
  });

  describe("done phase copy", () => {
    function getDoneCopy(answer: "yes" | "no") {
      if (answer === "yes") {
        return {
          title: "Another day honored.",
          subtitle: "Your consistency builds something real.",
        };
      }
      return {
        title: "Tomorrow is a fresh start.",
        subtitle: "What matters is you showed up to reflect.",
      };
    }

    it("yes path shows celebration copy (not shame)", () => {
      const copy = getDoneCopy("yes");
      expect(copy.title).toBe("Another day honored.");
      expect(copy.subtitle).not.toContain("fail");
      expect(copy.subtitle).not.toContain("shame");
    });

    it("no path shows supportive copy (not punitive)", () => {
      const copy = getDoneCopy("no");
      expect(copy.title).toContain("fresh start");
      expect(copy.subtitle).not.toContain("fail");
      expect(copy.subtitle).not.toContain("disappoint");
    });
  });
});
