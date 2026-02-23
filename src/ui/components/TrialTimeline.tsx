import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type TimelineStep = {
  label: string;
  color: string;
};

const STEPS: TimelineStep[] = [
  { label: "Start free", color: colors.accent },
  { label: "We'll remind you", color: colors.amber },
  { label: "First charge", color: colors.muted },
];

export default function TrialTimeline() {
  return (
    <View style={styles.container} accessibilityRole="list">
      <View style={styles.line} />
      {STEPS.map((step, i) => (
        <View key={step.label} style={styles.step}>
          <View style={[styles.dot, { backgroundColor: step.color }]} />
          <Text style={styles.dayLabel}>
            {i === 0 ? "Today" : `Day ${i + 1}`}
          </Text>
          <Text style={[styles.stepLabel, { color: step.color }]}>
            {step.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.md,
    position: "relative",
  },
  line: {
    position: "absolute",
    top: spacing.md + 5,
    left: "15%",
    right: "15%",
    height: 2,
    backgroundColor: "rgba(245, 242, 237, 0.1)",
  },
  step: {
    alignItems: "center",
    flex: 1,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: spacing.xs,
  },
  dayLabel: {
    fontSize: 11,
    color: colors.muted,
    marginBottom: 2,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
});
