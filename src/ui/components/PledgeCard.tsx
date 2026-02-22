/**
 * Pledge card — displays today's pledge text.
 */
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type PledgeCardProps = {
  pledgeText: string;
};

export default function PledgeCard({ pledgeText }: PledgeCardProps) {
  return (
    <View style={styles.card} accessibilityRole="text">
      <Text style={styles.pledge}>{pledgeText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.lg,
    alignItems: "center",
  },
  pledge: {
    fontSize: 19,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
    lineHeight: 28,
    fontStyle: "italic",
  },
});
