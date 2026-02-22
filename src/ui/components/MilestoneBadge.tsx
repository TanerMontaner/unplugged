/**
 * MilestoneBadge — renders a single milestone with status styling.
 * States: unlocked, current (next target), locked, locked-premium.
 */
import { View, Text, StyleSheet, Pressable } from "react-native";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";
import PremiumBadge from "./PremiumBadge";
import type { MilestoneBadgeStatus } from "../../features/milestones/milestoneStatus";

type MilestoneBadgeProps = {
  label: string;
  description: string;
  streakThreshold: number;
  status: MilestoneBadgeStatus;
  onPress?: () => void;
  onShare?: () => void;
};

export default function MilestoneBadge({
  label,
  description,
  streakThreshold,
  status,
  onPress,
  onShare,
}: MilestoneBadgeProps) {
  const isLocked = status === "locked" || status === "locked_premium";

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.container,
        status === "unlocked" && styles.unlocked,
        status === "current" && styles.current,
        isLocked && styles.locked,
        pressed && onPress && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${label} milestone, ${streakThreshold} days, ${status}`}
      accessibilityState={{ disabled: !onPress }}
    >
      <View style={styles.thresholdContainer}>
        <Text
          style={[
            styles.threshold,
            status === "unlocked" && styles.thresholdUnlocked,
            status === "current" && styles.thresholdCurrent,
            isLocked && styles.thresholdLocked,
          ]}
        >
          {streakThreshold}
        </Text>
        <Text style={[styles.daysLabel, isLocked && styles.textLocked]}>
          days
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.labelRow}>
          <Text
            style={[
              styles.label,
              status === "unlocked" && styles.labelUnlocked,
              isLocked && styles.textLocked,
            ]}
          >
            {label}
          </Text>
          {status === "locked_premium" && <PremiumBadge />}
        </View>
        <Text style={[styles.description, isLocked && styles.textLocked]}>
          {description}
        </Text>
      </View>

      {status === "unlocked" && onShare && (
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            onShare();
          }}
          style={styles.shareButton}
          accessibilityRole="button"
          accessibilityLabel={`Share ${label} milestone`}
          hitSlop={8}
        >
          <Text style={styles.shareText}>Share</Text>
        </Pressable>
      )}
      {status === "unlocked" && !onShare && (
        <Text style={styles.checkmark} accessibilityLabel="Unlocked">
          {"\u2713"}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: 14,
    backgroundColor: "rgba(245, 242, 237, 0.04)",
    gap: spacing.md,
  },
  unlocked: {
    backgroundColor: "rgba(232, 168, 56, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(232, 168, 56, 0.2)",
  },
  current: {
    backgroundColor: "rgba(91, 181, 162, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(91, 181, 162, 0.25)",
  },
  locked: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.85,
  },
  thresholdContainer: {
    alignItems: "center",
    minWidth: 44,
  },
  threshold: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  thresholdUnlocked: {
    color: colors.amber,
  },
  thresholdCurrent: {
    color: colors.accent,
  },
  thresholdLocked: {
    color: colors.muted,
  },
  daysLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: colors.muted,
    marginTop: -2,
  },
  content: {
    flex: 1,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  labelUnlocked: {
    color: colors.amber,
  },
  description: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  textLocked: {
    color: colors.muted,
  },
  shareButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    backgroundColor: "rgba(232, 168, 56, 0.12)",
  },
  shareText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.amber,
  },
  checkmark: {
    fontSize: 18,
    color: colors.amber,
    fontWeight: "700",
  },
});
