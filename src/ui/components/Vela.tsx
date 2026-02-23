/**
 * Vela — the meditative flame mascot.
 * Renders Lottie animations with state-based transitions.
 * States: idle, bounce-in, attentive, react-dim, lit, celebrate, steady, dim, patient.
 * Milestone variants: 30-day and 90-day streak override base state appearance.
 */
import { useCallback, useRef } from "react";
import { View } from "react-native";
import LottieView from "lottie-react-native";
import { getVelaAnimation, isLoopingState } from "./velaAssets";
import type { VelaState } from "../../types";

type VelaProps = {
  state?: VelaState;
  milestone?: number;
  size?: number;
  onAnimationFinish?: () => void;
};

export default function Vela({
  state = "idle",
  milestone = 0,
  size = 120,
  onAnimationFinish,
}: VelaProps) {
  const lottieRef = useRef<LottieView>(null);

  const handleAnimationFinish = useCallback(() => {
    onAnimationFinish?.();
  }, [onAnimationFinish]);

  return (
    <View
      style={{ alignItems: "center", justifyContent: "center" }}
      accessibilityLabel="Vela, your meditation flame"
      accessibilityRole="image"
    >
      <LottieView
        ref={lottieRef}
        source={getVelaAnimation(state, milestone)}
        autoPlay
        loop={isLoopingState(state)}
        onAnimationFinish={handleAnimationFinish}
        style={{ width: size, height: size * 1.5 }}
      />
    </View>
  );
}
