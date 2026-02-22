import {
  MILESTONES,
  getMilestoneAtThreshold,
  isMilestonePremium,
} from "../../src/features/milestones/milestones";
import {
  getNextMilestone,
  getUnlockedMilestones,
  detectNewUnlocks,
} from "../../src/features/milestones/badgeUnlocks";
import type { MilestoneTier } from "../../src/features/milestones/contracts";

describe("milestones", () => {
  describe("milestone config", () => {
    it("has milestones in ascending order", () => {
      for (let i = 1; i < MILESTONES.length; i++) {
        expect(MILESTONES[i].streakThreshold).toBeGreaterThan(
          MILESTONES[i - 1].streakThreshold,
        );
      }
    });

    it("includes 3-day milestone as free", () => {
      const m = getMilestoneAtThreshold(3);
      expect(m).toBeDefined();
      expect(m!.tier).toBe("free");
    });

    it("includes 7, 14, 30 as free milestones", () => {
      for (const days of [7, 14, 30]) {
        const m = getMilestoneAtThreshold(days);
        expect(m).toBeDefined();
        expect(m!.tier).toBe("free");
      }
    });

    it("includes 60, 90, 180, 365 as premium milestones", () => {
      for (const days of [60, 90, 180, 365]) {
        const m = getMilestoneAtThreshold(days);
        expect(m).toBeDefined();
        expect(m!.tier).toBe("premium");
      }
    });

    it("has no duplicate thresholds", () => {
      const thresholds = MILESTONES.map((m) => m.streakThreshold);
      expect(new Set(thresholds).size).toBe(thresholds.length);
    });

    it("has no duplicate IDs", () => {
      const ids = MILESTONES.map((m) => m.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  describe("isMilestonePremium", () => {
    it("returns false for free milestone", () => {
      expect(isMilestonePremium("m_7")).toBe(false);
    });

    it("returns true for premium milestone", () => {
      expect(isMilestonePremium("m_90")).toBe(true);
    });

    it("returns false for unknown milestone", () => {
      expect(isMilestonePremium("m_unknown")).toBe(false);
    });
  });

  describe("getMilestoneAtThreshold", () => {
    it("returns milestone at exact threshold", () => {
      const m = getMilestoneAtThreshold(7);
      expect(m).toBeDefined();
      expect(m!.id).toBe("m_7");
    });

    it("returns undefined for non-threshold day", () => {
      expect(getMilestoneAtThreshold(5)).toBeUndefined();
    });
  });

  describe("getNextMilestone", () => {
    it("returns 3-day milestone for streak 0", () => {
      const next = getNextMilestone(0);
      expect(next).toBeDefined();
      expect(next!.streakThreshold).toBe(3);
    });

    it("returns 7-day milestone for streak 3", () => {
      const next = getNextMilestone(3);
      expect(next).toBeDefined();
      expect(next!.streakThreshold).toBe(7);
    });

    it("returns 14-day milestone for streak 7", () => {
      const next = getNextMilestone(7);
      expect(next).toBeDefined();
      expect(next!.streakThreshold).toBe(14);
    });

    it("skips premium milestones for free users", () => {
      const next = getNextMilestone(30, "free");
      expect(next).toBeUndefined();
    });

    it("returns premium milestone for premium users", () => {
      const next = getNextMilestone(30, "premium");
      expect(next).toBeDefined();
      expect(next!.streakThreshold).toBe(60);
    });

    it("returns undefined after all milestones reached by premium user", () => {
      const next = getNextMilestone(365, "premium");
      expect(next).toBeUndefined();
    });

    it("returns next premium milestone as locked target for free user when no free milestones left", () => {
      // Free users with streak > 30 have no more free milestones
      // getNextMilestone with "all" entitlement shows next aspirational target
      const next = getNextMilestone(30, "all");
      expect(next).toBeDefined();
      expect(next!.streakThreshold).toBe(60);
      expect(next!.tier).toBe("premium");
    });
  });

  describe("getUnlockedMilestones", () => {
    it("returns empty array for streak 0", () => {
      expect(getUnlockedMilestones(0)).toHaveLength(0);
    });

    it("returns 3-day milestone for streak 3", () => {
      const unlocked = getUnlockedMilestones(3);
      expect(unlocked).toHaveLength(1);
      expect(unlocked[0].id).toBe("m_3");
    });

    it("returns free milestones for free user at streak 30", () => {
      const unlocked = getUnlockedMilestones(30, "free");
      expect(unlocked).toHaveLength(4); // 3, 7, 14, 30
      expect(unlocked.map((m) => m.streakThreshold)).toEqual([3, 7, 14, 30]);
    });

    it("returns free + premium milestones for premium user at streak 90", () => {
      const unlocked = getUnlockedMilestones(90, "premium");
      expect(unlocked).toHaveLength(6); // 3, 7, 14, 30, 60, 90
    });

    it("excludes premium milestones for free user even if streak exceeds them", () => {
      const unlocked = getUnlockedMilestones(100, "free");
      expect(unlocked).toHaveLength(4); // 3, 7, 14, 30 only
    });
  });

  describe("detectNewUnlocks", () => {
    it("detects 7-day milestone when crossing threshold", () => {
      const newUnlocks = detectNewUnlocks(6, 7);
      expect(newUnlocks).toHaveLength(1);
      expect(newUnlocks[0].id).toBe("m_7");
    });

    it("detects 3-day milestone when crossing threshold", () => {
      const newUnlocks = detectNewUnlocks(2, 3);
      expect(newUnlocks).toHaveLength(1);
      expect(newUnlocks[0].id).toBe("m_3");
    });

    it("detects no new unlocks when staying at same streak", () => {
      const newUnlocks = detectNewUnlocks(7, 7);
      expect(newUnlocks).toHaveLength(0);
    });

    it("detects no unlock for non-threshold crossing", () => {
      const newUnlocks = detectNewUnlocks(4, 5);
      expect(newUnlocks).toHaveLength(0);
    });

    it("detects multiple unlocks when jumping past multiple thresholds", () => {
      // Jump from 2 to 8 should unlock both 3 and 7
      const newUnlocks = detectNewUnlocks(2, 8);
      expect(newUnlocks).toHaveLength(2);
      expect(newUnlocks.map((m) => m.streakThreshold)).toEqual([3, 7]);
    });

    it("does not detect premium unlocks for free users", () => {
      const newUnlocks = detectNewUnlocks(59, 60, "free");
      expect(newUnlocks).toHaveLength(0);
    });

    it("detects premium unlocks for premium users", () => {
      const newUnlocks = detectNewUnlocks(59, 60, "premium");
      expect(newUnlocks).toHaveLength(1);
      expect(newUnlocks[0].id).toBe("m_60");
    });

    it("handles streak reset (decrease) gracefully", () => {
      const newUnlocks = detectNewUnlocks(10, 0);
      expect(newUnlocks).toHaveLength(0);
    });

    it("returns empty for same values", () => {
      const newUnlocks = detectNewUnlocks(14, 14);
      expect(newUnlocks).toHaveLength(0);
    });
  });
});
