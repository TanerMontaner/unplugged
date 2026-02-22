/**
 * Vela — the meditative flame mascot.
 * Placeholder: rounded droplet silhouette with breathing pulse.
 * States: idle, lit, steady, dim (from VelaState type).
 */
import { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";
import type { VelaState } from "../../types";
import { colors } from "../../core/constants/colors";

type VelaProps = {
  state?: VelaState;
  size?: number;
};

const STATE_CONFIG: Record<VelaState, { opacity: number; scale: number }> = {
  idle: { opacity: 0.6, scale: 1 },
  lit: { opacity: 1, scale: 1.05 },
  steady: { opacity: 0.9, scale: 1.02 },
  dim: { opacity: 0.4, scale: 0.95 },
};

const BREATHING_DURATION_MS = 4000; // half cycle (4s in, 4s out = 8s total)

export default function Vela({ state = "idle", size = 120 }: VelaProps) {
  const config = STATE_CONFIG[state];
  const breathe = useSharedValue(0);

  useEffect(() => {
    breathe.value = withRepeat(
      withTiming(1, {
        duration: BREATHING_DURATION_MS,
        easing: Easing.inOut(Easing.sin),
      }),
      -1, // infinite
      true, // reverse
    );
  }, [breathe]);

  const animatedStyle = useAnimatedStyle(() => {
    const scaleRange = 0.03; // subtle breathing amplitude
    const opacityRange = 0.1;
    return {
      opacity: config.opacity - opacityRange / 2 + breathe.value * opacityRange,
      transform: [
        { scale: config.scale - scaleRange / 2 + breathe.value * scaleRange },
      ],
    };
  });

  const flameSize = size;
  const eyeSize = size * 0.08;
  const eyeSpacing = size * 0.18;
  const eyeTop = size * 0.45;

  return (
    <Animated.View
      style={[
        styles.container,
        { width: flameSize, height: flameSize * 1.3 },
        animatedStyle,
      ]}
      accessibilityLabel="Vela, your meditation flame"
      accessibilityRole="image"
    >
      {/* Flame body — droplet silhouette */}
      <View
        style={[
          styles.flame,
          {
            width: flameSize,
            height: flameSize * 1.3,
            borderRadius: flameSize * 0.5,
            borderTopLeftRadius: flameSize * 0.45,
            borderTopRightRadius: flameSize * 0.45,
            backgroundColor:
              state === "lit" || state === "steady"
                ? colors.amber
                : state === "dim"
                  ? colors.muted
                  : colors.amber,
          },
        ]}
      />
      {/* Eyes */}
      <View style={[styles.eyeContainer, { top: eyeTop }]}>
        <View
          style={[
            styles.eye,
            {
              width: eyeSize,
              height: eyeSize,
              borderRadius: eyeSize / 2,
              marginRight: eyeSpacing,
            },
          ]}
        />
        <View
          style={[
            styles.eye,
            {
              width: eyeSize,
              height: eyeSize,
              borderRadius: eyeSize / 2,
            },
          ]}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  flame: {
    position: "absolute",
  },
  eyeContainer: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  eye: {
    backgroundColor: colors.text,
  },
});
