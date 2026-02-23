import { Pressable, View, Text, StyleSheet } from "react-native";
import * as Haptics from "expo-haptics";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type Props = {
  plan: "weekly" | "monthly" | "yearly";
  price: string;
  perMonth?: string;
  badge?: string;
  trialLabel?: string;
  selected: boolean;
  onPress: () => void;
};

export default function PricingCard({
  plan,
  price,
  perMonth,
  badge,
  trialLabel,
  selected,
  onPress,
}: Props) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const planLabel =
    plan === "weekly" ? "Weekly" : plan === "monthly" ? "Monthly" : "Yearly";

  return (
    <Pressable
      onPress={handlePress}
      style={[styles.card, selected && styles.selected]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${planLabel} plan, ${price}`}
    >
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
      <Text style={styles.planLabel}>{planLabel}</Text>
      <Text style={[styles.price, selected && styles.selectedPrice]}>
        {price}
      </Text>
      {perMonth ? (
        <Text style={styles.perMonth}>{perMonth}</Text>
      ) : null}
      {trialLabel ? (
        <Text style={styles.trial}>{trialLabel}</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "transparent",
    padding: spacing.md,
    alignItems: "center",
    marginHorizontal: spacing.xs,
  },
  selected: {
    borderColor: colors.accent,
    backgroundColor: "rgba(91, 181, 162, 0.1)",
  },
  badge: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginBottom: spacing.xs,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.background,
    textTransform: "uppercase",
  },
  planLabel: {
    fontSize: 13,
    color: colors.muted,
    fontWeight: "500",
    marginBottom: spacing.xs,
  },
  price: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },
  selectedPrice: {
    color: colors.accent,
  },
  perMonth: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  trial: {
    fontSize: 12,
    color: colors.accent,
    fontWeight: "600",
    marginTop: spacing.xs,
  },
});
