import {
  getVelaAnimation,
  isLoopingState,
  VELA_ANIMATIONS,
} from "../../src/ui/components/velaAssets";
import type { VelaState } from "../../src/types";

describe("isLoopingState", () => {
  const looping: VelaState[] = ["idle", "attentive", "lit", "steady", "dim", "patient"];
  const oneShot: VelaState[] = ["bounce-in", "react-dim", "celebrate"];

  it.each(looping)("'%s' is a looping state", (state) => {
    expect(isLoopingState(state)).toBe(true);
  });

  it.each(oneShot)("'%s' is a one-shot state", (state) => {
    expect(isLoopingState(state)).toBe(false);
  });
});

describe("getVelaAnimation", () => {
  it("returns dim asset for dim state regardless of milestone", () => {
    const result = getVelaAnimation("dim", 90);
    expect(result).toBe(VELA_ANIMATIONS.dim);
  });

  it("returns milestone90 for non-dim state at milestone >= 90", () => {
    const result = getVelaAnimation("idle", 90);
    expect(result).toBe(VELA_ANIMATIONS.milestone90);
  });

  it("returns milestone30 for non-dim state at milestone >= 30", () => {
    const result = getVelaAnimation("lit", 30);
    expect(result).toBe(VELA_ANIMATIONS.milestone30);
  });

  it("returns base state animation for no milestone", () => {
    const result = getVelaAnimation("idle", 0);
    expect(result).toBe(VELA_ANIMATIONS.idle);
  });
});
