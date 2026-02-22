import { deriveMilestoneStatus } from "../../src/features/milestones/milestoneStatus";
import { MILESTONES } from "../../src/features/milestones/milestones";
import type { MilestoneDefinition } from "../../src/features/milestones/contracts";

function findMilestone(id: string): MilestoneDefinition {
  const m = MILESTONES.find((ms) => ms.id === id);
  if (!m) throw new Error(`Milestone not found: ${id}`);
  return m;
}

describe("deriveMilestoneStatus", () => {
  describe("free user", () => {
    const isPremium = false;

    it("marks free milestone as unlocked when streak >= threshold", () => {
      expect(deriveMilestoneStatus(findMilestone("m_7"), 7, isPremium)).toBe("unlocked");
      expect(deriveMilestoneStatus(findMilestone("m_7"), 15, isPremium)).toBe("unlocked");
    });

    it("marks next reachable free milestone as current", () => {
      expect(deriveMilestoneStatus(findMilestone("m_7"), 5, isPremium)).toBe("current");
    });

    it("marks future free milestone as locked (not current)", () => {
      // m_14 should be locked when streak is 5 (m_7 is current)
      expect(deriveMilestoneStatus(findMilestone("m_14"), 5, isPremium)).toBe("locked");
    });

    it("marks premium milestone as locked_premium regardless of streak", () => {
      expect(deriveMilestoneStatus(findMilestone("m_60"), 0, isPremium)).toBe("locked_premium");
      expect(deriveMilestoneStatus(findMilestone("m_90"), 100, isPremium)).toBe("locked_premium");
    });

    it("marks 3-day as current for streak 0", () => {
      expect(deriveMilestoneStatus(findMilestone("m_3"), 0, isPremium)).toBe("current");
    });
  });

  describe("premium user", () => {
    const isPremium = true;

    it("marks premium milestone as unlocked when streak >= threshold", () => {
      expect(deriveMilestoneStatus(findMilestone("m_60"), 60, isPremium)).toBe("unlocked");
      expect(deriveMilestoneStatus(findMilestone("m_90"), 100, isPremium)).toBe("unlocked");
    });

    it("marks next premium milestone as current after free milestones done", () => {
      expect(deriveMilestoneStatus(findMilestone("m_60"), 35, isPremium)).toBe("current");
    });

    it("marks distant premium milestone as locked", () => {
      expect(deriveMilestoneStatus(findMilestone("m_365"), 35, isPremium)).toBe("locked");
    });
  });

  describe("all milestones rendering", () => {
    it("produces correct statuses for a fresh free user", () => {
      const statuses = MILESTONES.map((m) => ({
        id: m.id,
        status: deriveMilestoneStatus(m, 0, false),
      }));

      expect(statuses).toEqual([
        { id: "m_3", status: "current" },
        { id: "m_7", status: "locked" },
        { id: "m_14", status: "locked" },
        { id: "m_30", status: "locked" },
        { id: "m_60", status: "locked_premium" },
        { id: "m_90", status: "locked_premium" },
        { id: "m_180", status: "locked_premium" },
        { id: "m_365", status: "locked_premium" },
      ]);
    });

    it("produces correct statuses for a free user at streak 14", () => {
      const statuses = MILESTONES.map((m) => ({
        id: m.id,
        status: deriveMilestoneStatus(m, 14, false),
      }));

      expect(statuses).toEqual([
        { id: "m_3", status: "unlocked" },
        { id: "m_7", status: "unlocked" },
        { id: "m_14", status: "unlocked" },
        { id: "m_30", status: "current" },
        { id: "m_60", status: "locked_premium" },
        { id: "m_90", status: "locked_premium" },
        { id: "m_180", status: "locked_premium" },
        { id: "m_365", status: "locked_premium" },
      ]);
    });

    it("produces correct statuses for a premium user at streak 100", () => {
      const statuses = MILESTONES.map((m) => ({
        id: m.id,
        status: deriveMilestoneStatus(m, 100, true),
      }));

      expect(statuses).toEqual([
        { id: "m_3", status: "unlocked" },
        { id: "m_7", status: "unlocked" },
        { id: "m_14", status: "unlocked" },
        { id: "m_30", status: "unlocked" },
        { id: "m_60", status: "unlocked" },
        { id: "m_90", status: "unlocked" },
        { id: "m_180", status: "current" },
        { id: "m_365", status: "locked" },
      ]);
    });
  });
});
