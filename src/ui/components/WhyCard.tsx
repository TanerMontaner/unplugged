/**
 * Why card — displays the user's "why" on home and onboarding screens.
 */
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type WhyCardProps = {
  whyText: string;
};

export default function WhyCard({ whyText }: WhyCardProps) {
  return (
    <View style={styles.card} accessibilityRole="text">
      <Text style={styles.label}>Your why</Text>
      <Text style={styles.why}>{whyText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.md,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.muted,
    marginBottom: spacing.xs,
  },
  why: {
    fontSize: 17,
    fontWeight: "500",
    color: colors.text,
    lineHeight: 24,
  },
});
