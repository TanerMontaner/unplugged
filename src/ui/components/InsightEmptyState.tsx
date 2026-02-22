/**
 * InsightEmptyState — encouraging message for insufficient data.
 */
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type InsightEmptyStateProps = {
  message?: string;
};

export default function InsightEmptyState({
  message = "Keep checking in to unlock your insights. A few more days and patterns will start to appear.",
}: InsightEmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Building your picture</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: spacing.xxl,
    gap: spacing.md,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
  },
  message: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: spacing.lg,
  },
});
