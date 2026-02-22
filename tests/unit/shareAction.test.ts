import {
  canShareMilestone,
} from "../../src/core/sharing/share";
import type { MilestoneBadgeStatus } from "../../src/features/milestones/milestoneStatus";

describe("canShareMilestone", () => {
  it("allows sharing for unlocked milestones", () => {
    expect(canShareMilestone("unlocked")).toBe(true);
  });

  it("blocks sharing for locked milestones", () => {
    expect(canShareMilestone("locked")).toBe(false);
  });

  it("blocks sharing for locked_premium milestones", () => {
    expect(canShareMilestone("locked_premium")).toBe(false);
  });

  it("blocks sharing for current (not yet unlocked) milestones", () => {
    expect(canShareMilestone("current")).toBe(false);
  });
});
