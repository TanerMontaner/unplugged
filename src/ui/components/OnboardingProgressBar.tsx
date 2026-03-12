import { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";
import type { OnboardingStep } from "../../types";
import { getOnboardingProgressPercent } from "../../features/onboarding/selectors";

type Props = {
  currentStep: OnboardingStep;
};

export default function OnboardingProgressBar({ currentStep }: Props) {
  const percent = getOnboardingProgressPercent(currentStep);
  const width = useSharedValue(percent * 100);

  useEffect(() => {
    width.value = withTiming(percent * 100, {
      duration: 300,
      easing: Easing.out(Easing.ease),
    });
  }, [percent, width]);

  const animatedWidth = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  // Hide on paywall
  if (percent === 0) return null;

  return (
    <View
      style={styles.container}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent * 100) }}
    >
      <View style={styles.track}>
        <Animated.View style={[styles.fill, animatedWidth]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  track: {
    height: 4,
    backgroundColor: "rgba(245, 242, 237, 0.1)",
    borderRadius: 2,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
});
