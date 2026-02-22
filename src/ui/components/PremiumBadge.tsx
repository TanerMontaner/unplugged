/**
 * PremiumBadge — small reusable chip indicating premium content.
 * Calm styling, no aggressive sales tone.
 */
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type PremiumBadgeProps = {
  label?: string;
};

export default function PremiumBadge({ label = "Premium" }: PremiumBadgeProps) {
  return (
    <View style={styles.badge} accessibilityLabel={`${label} feature`}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "rgba(232, 168, 56, 0.15)",
  },
  text: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.amber,
    letterSpacing: 0.3,
  },
});
