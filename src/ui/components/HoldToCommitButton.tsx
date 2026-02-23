import { useCallback } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  Easing,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { colors } from "../../core/constants/colors";

type Props = {
  onCommit: () => void;
  holdDuration?: number;
};

const RING_SIZE = 100;
const STROKE_WIDTH = 4;

export default function HoldToCommitButton({
  onCommit,
  holdDuration = 2500,
}: Props) {
  const progress = useSharedValue(0);
  const isComplete = useSharedValue(false);

  const triggerCommit = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onCommit();
  }, [onCommit]);

  const longPress = Gesture.LongPress()
    .minDuration(holdDuration)
    .onBegin(() => {
      if (isComplete.value) return;
      progress.value = withTiming(1, {
        duration: holdDuration,
        easing: Easing.linear,
      });
    })
    .onEnd(() => {
      if (isComplete.value) return;
      isComplete.value = true;
      runOnJS(triggerCommit)();
    })
    .onFinalize(() => {
      if (!isComplete.value) {
        progress.value = withTiming(0, { duration: 200 });
      }
    });

  const ringStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(232, 168, 56, ${0.3 + progress.value * 0.7})`,
    borderWidth: STROKE_WIDTH,
    transform: [{ scale: 1 + progress.value * 0.05 }],
  }));

  const fillStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: progress.value }],
  }));

  return (
    <View style={styles.container}>
      <GestureDetector gesture={longPress}>
        <Animated.View
          style={[styles.ring, ringStyle]}
          accessibilityRole="button"
          accessibilityLabel="Hold to commit"
          accessibilityHint="Press and hold for 2 seconds to sign your commitment"
        >
          <Animated.View style={[styles.fill, fillStyle]} />
          <Text style={styles.label}>Hold</Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    borderColor: "rgba(232, 168, 56, 0.3)",
    borderWidth: STROKE_WIDTH,
  },
  fill: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RING_SIZE / 2,
    backgroundColor: "rgba(232, 168, 56, 0.15)",
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.amber,
  },
});
