/**
 * Milestones screen — shows unlocked / current / locked milestones.
 * Premium badges visible but clearly marked. Tapping premium → soft paywall.
 */
import { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import Screen from "../../src/ui/components/Screen";
import StreakRing from "../../src/ui/components/StreakRing";
import MilestoneBadge from "../../src/ui/components/MilestoneBadge";
import { getItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import { createInitialStreak } from "../../src/features/pledge/streakMachine";
import { MILESTONES } from "../../src/features/milestones/milestones";
import { getNextMilestone } from "../../src/features/milestones/badgeUnlocks";
import { deriveMilestoneStatus } from "../../src/features/milestones/milestoneStatus";
import { buildMilestoneSharePayload } from "../../src/features/milestones/shareCard";
import { canShareMilestone, shareMilestoneCard } from "../../src/core/sharing/share";
import type { MilestoneBadgeStatus } from "../../src/features/milestones/milestoneStatus";
import type { MilestoneDefinition } from "../../src/features/milestones/contracts";
import type { StreakState } from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

type MilestoneViewModel = {
  streakCount: number;
  nextMilestone: MilestoneDefinition | undefined;
  items: Array<{
    milestone: MilestoneDefinition;
    status: MilestoneBadgeStatus;
  }>;
};

export default function MilestonesScreen() {
  const [viewModel, setViewModel] = useState<MilestoneViewModel | null>(null);

  const loadState = useCallback(async () => {
    const streak = await getItem<StreakState>(
      STORAGE_KEYS.STREAK_STATE,
      createInitialStreak(),
    );

    // TODO: Read premium entitlement when I1.x is implemented
    const isPremium = false;

    const entitlement = isPremium ? "premium" : "all";
    const nextMilestone = getNextMilestone(streak.streakCount, entitlement);

    const items = MILESTONES.map((milestone) => ({
      milestone,
      status: deriveMilestoneStatus(milestone, streak.streakCount, isPremium),
    }));

    setViewModel({
      streakCount: streak.streakCount,
      nextMilestone,
      items,
    });
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  if (!viewModel) return null;

  const handlePremiumTap = () => {
    // TODO: Wire to soft paywall in I2.x
    // Analytics: premium_feature_tapped
  };

  const handleShare = async (milestone: MilestoneDefinition) => {
    // Analytics: milestone_share_initiated
    const payload = buildMilestoneSharePayload(milestone);
    await shareMilestoneCard(payload);
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Milestones</Text>

        <View style={styles.streakSummary}>
          <StreakRing count={viewModel.streakCount} size={64} />
          {viewModel.nextMilestone && (
            <View style={styles.nextInfo}>
              <Text style={styles.nextLabel}>Next milestone</Text>
              <Text style={styles.nextValue}>
                {viewModel.nextMilestone.streakThreshold} days — {viewModel.nextMilestone.label}
              </Text>
              <Text style={styles.nextProgress}>
                {Math.max(0, viewModel.nextMilestone.streakThreshold - viewModel.streakCount)} days to go
              </Text>
            </View>
          )}
          {!viewModel.nextMilestone && (
            <View style={styles.nextInfo}>
              <Text style={styles.nextLabel}>All milestones reached</Text>
              <Text style={styles.nextValue}>Keep the flame alive</Text>
            </View>
          )}
        </View>

        <View style={styles.list}>
          {viewModel.items.map(({ milestone, status }) => (
            <MilestoneBadge
              key={milestone.id}
              label={milestone.label}
              description={milestone.description}
              streakThreshold={milestone.streakThreshold}
              status={status}
              onPress={status === "locked_premium" ? handlePremiumTap : undefined}
              onShare={
                canShareMilestone(status)
                  ? () => handleShare(milestone)
                  : undefined
              }
            />
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.text,
  },
  streakSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: "rgba(245, 242, 237, 0.04)",
    borderRadius: 14,
    padding: spacing.md,
  },
  nextInfo: {
    flex: 1,
  },
  nextLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  nextValue: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginTop: 2,
  },
  nextProgress: {
    fontSize: 13,
    color: colors.accent,
    marginTop: 2,
  },
  list: {
    gap: spacing.sm,
  },
});
