/**
 * ProgressivePromptCard — compact, calm prompt card for the Home prompt slot.
 * Looks like guidance, not a popup ad.
 * Supports accept, snooze, and dismiss actions.
 */
import { View, Text, StyleSheet, Pressable } from "react-native";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";
import PremiumBadge from "./PremiumBadge";

type ProgressivePromptCardProps = {
  title: string;
  body: string;
  ctaLabel: string;
  onAccept: () => void;
  onSnooze?: () => void;
  onDismiss?: () => void;
  premiumBadge?: boolean;
};

export default function ProgressivePromptCard({
  title,
  body,
  ctaLabel,
  onAccept,
  onSnooze,
  onDismiss,
  premiumBadge = false,
}: ProgressivePromptCardProps) {
  return (
    <View
      style={styles.container}
      accessibilityRole="none"
      accessibilityLabel={`Setup suggestion: ${title}`}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {premiumBadge && <PremiumBadge />}
      </View>

      <Text style={styles.body}>{body}</Text>

      <View style={styles.actions}>
        <Pressable
          onPress={onAccept}
          style={({ pressed }) => [styles.acceptButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={ctaLabel}
        >
          <Text style={styles.acceptText}>{ctaLabel}</Text>
        </Pressable>

        <View style={styles.secondaryActions}>
          {onSnooze && (
            <Pressable
              onPress={onSnooze}
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Remind me later"
            >
              <Text style={styles.secondaryText}>Later</Text>
            </Pressable>
          )}
          {onDismiss && (
            <Pressable
              onPress={onDismiss}
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Dismiss suggestion"
            >
              <Text style={styles.secondaryText}>Dismiss</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "rgba(91, 181, 162, 0.06)",
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(91, 181, 162, 0.15)",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  body: {
    fontSize: 14,
    color: colors.muted,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  acceptButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 10,
    backgroundColor: colors.accent,
  },
  acceptText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.background,
  },
  secondaryActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  secondaryButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  secondaryText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.muted,
  },
  pressed: {
    opacity: 0.7,
  },
});
