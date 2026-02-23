/**
 * Vela Lottie animation asset map.
 * Maps VelaState to Lottie JSON sources with looping and milestone logic.
 */
import type { VelaState } from "../../types";

/* eslint-disable @typescript-eslint/no-require-imports */
export const VELA_ANIMATIONS = {
  idle: require("../../../assets/vela/lottie/vela-idle.json"),
  "bounce-in": require("../../../assets/vela/lottie/vela-bounce-in.json"),
  attentive: require("../../../assets/vela/lottie/vela-attentive.json"),
  "react-dim": require("../../../assets/vela/lottie/vela-react-dim.json"),
  lit: require("../../../assets/vela/lottie/vela-lit.json"),
  celebrate: require("../../../assets/vela/lottie/vela-celebrate.json"),
  steady: require("../../../assets/vela/lottie/vela-steady.json"),
  dim: require("../../../assets/vela/lottie/vela-dim.json"),
  patient: require("../../../assets/vela/lottie/vela-patient.json"),
  milestone30: require("../../../assets/vela/lottie/vela-milestone-30.json"),
  milestone90: require("../../../assets/vela/lottie/vela-milestone-90.json"),
} as const;
/* eslint-enable @typescript-eslint/no-require-imports */

const LOOPING_STATES: Set<VelaState> = new Set([
  "idle",
  "attentive",
  "lit",
  "steady",
  "dim",
  "patient",
]);

export function isLoopingState(state: VelaState): boolean {
  return LOOPING_STATES.has(state);
}

export function getVelaAnimation(
  state: VelaState,
  milestone: number,
): (typeof VELA_ANIMATIONS)[keyof typeof VELA_ANIMATIONS] {
  if (state === "dim") return VELA_ANIMATIONS.dim;
  if (milestone >= 90) return VELA_ANIMATIONS.milestone90;
  if (milestone >= 30) return VELA_ANIMATIONS.milestone30;
  return VELA_ANIMATIONS[state];
}
