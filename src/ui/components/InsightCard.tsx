/**
 * InsightCard — a single insight display card.
 * Used in the premium insights screen.
 */
import { View, Text, StyleSheet } from "react-native";
import type { ReactNode } from "react";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type InsightCardProps = {
  title: string;
  value?: string;
  subtitle?: string;
  children?: ReactNode;
};

export default function InsightCard({
  title,
  value,
  subtitle,
  children,
}: InsightCardProps) {
  return (
    <View style={styles.card} accessibilityRole="summary">
      <Text style={styles.title}>{title}</Text>
      {value && <Text style={styles.value}>{value}</Text>}
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.md,
    gap: spacing.xs,
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    lineHeight: 18,
  },
});
