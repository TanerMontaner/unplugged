import {
  buildMilestoneSharePayload,
} from "../../src/features/milestones/shareCard";
import { MILESTONES } from "../../src/features/milestones/milestones";
import type { MilestoneDefinition } from "../../src/features/milestones/contracts";

function findMilestone(id: string): MilestoneDefinition {
  const m = MILESTONES.find((ms) => ms.id === id);
  if (!m) throw new Error(`Milestone not found: ${id}`);
  return m;
}

describe("buildMilestoneSharePayload", () => {
  it("generates share text for an unlocked milestone", () => {
    const payload = buildMilestoneSharePayload(findMilestone("m_7"));
    expect(payload.title).toContain("7");
    expect(payload.plainText).toBeTruthy();
    expect(payload.plainText.length).toBeGreaterThan(0);
  });

  it("includes milestone label in share text", () => {
    const payload = buildMilestoneSharePayload(findMilestone("m_30"));
    expect(payload.plainText).toContain("One Month");
  });

  it("does not include personal data by default", () => {
    const payload = buildMilestoneSharePayload(findMilestone("m_7"));
    expect(payload.plainText).not.toContain("@");
    expect(payload.plainText).not.toContain("email");
  });

  it("generates deterministic output for the same milestone", () => {
    const a = buildMilestoneSharePayload(findMilestone("m_14"));
    const b = buildMilestoneSharePayload(findMilestone("m_14"));
    expect(a).toEqual(b);
  });

  it("generates different output for different milestones", () => {
    const a = buildMilestoneSharePayload(findMilestone("m_7"));
    const b = buildMilestoneSharePayload(findMilestone("m_30"));
    expect(a.plainText).not.toBe(b.plainText);
  });

  it("includes days count in title", () => {
    const payload = buildMilestoneSharePayload(findMilestone("m_90"));
    expect(payload.title).toContain("90");
  });

  it("has a subtitle", () => {
    const payload = buildMilestoneSharePayload(findMilestone("m_7"));
    expect(payload.subtitle).toBeTruthy();
  });

  it("includes app attribution", () => {
    const payload = buildMilestoneSharePayload(findMilestone("m_7"));
    expect(payload.plainText.toLowerCase()).toContain("unplugged");
  });
});
