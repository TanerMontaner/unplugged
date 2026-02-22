/**
 * Insights screen — premium analytics dashboard.
 * 4 states: premium_full, premium_insufficient, free_teaser, error.
 * No aggregation logic in UI — consumes snapshot only.
 */
import { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import * as Haptics from "expo-haptics";
import Screen from "../../src/ui/components/Screen";
import InsightCard from "../../src/ui/components/InsightCard";
import InsightChartBars from "../../src/ui/components/InsightChartBars";
import InsightEmptyState from "../../src/ui/components/InsightEmptyState";
import CTAButton from "../../src/ui/components/CTAButton";
import PremiumBadge from "../../src/ui/components/PremiumBadge";
import { getItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import { buildInsightsSnapshot } from "../../src/features/insights/aggregation";
import { resolveInsightsScreenState } from "../../src/features/insights/screenState";
import type { InsightsSnapshot, InsightTimeRange } from "../../src/features/insights/contracts";
import type {
  DailyCheckinRecord,
  PremiumEntitlementSnapshot,
} from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";
import { getTodayLocalDateKey } from "../../src/utils/date";

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function InsightsScreen() {
  const [range, setRange] = useState<InsightTimeRange>("7d");
  const [snapshot, setSnapshot] = useState<InsightsSnapshot | null>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [checkins, premiumCache] = await Promise.all([
        getItem<DailyCheckinRecord[]>(STORAGE_KEYS.CHECKIN_HISTORY, []),
        getItem<PremiumEntitlementSnapshot | null>(STORAGE_KEYS.PREMIUM_CACHE, null),
      ]);

      setIsPremium(premiumCache?.isPremiumUnlocked ?? false);

      const snap = buildInsightsSnapshot({
        checkins,
        focusSessions: [], // TODO: load from focus session storage in G1.x
        referenceDate: getTodayLocalDateKey(),
        range,
      });
      setSnapshot(snap);
    } catch {
      setSnapshot(null);
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return null;

  const screenState = resolveInsightsScreenState({ isPremium, snapshot });

  // --- Error State ---
  if (screenState === "error") {
    return (
      <Screen centered>
        <Text style={styles.errorText}>
          Something went wrong loading your insights.
        </Text>
      </Screen>
    );
  }

  // --- Free Teaser State ---
  if (screenState === "free_teaser") {
    return (
      <Screen>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Insights</Text>
          <PremiumBadge />

          <View style={styles.teaserCard}>
            <Text style={styles.teaserTitle}>
              See your patterns, not just your streak
            </Text>
            <Text style={styles.teaserBody}>
              Unlock weekly summaries, trigger analysis, and personalized
              observations about your digital habits.
            </Text>
          </View>

          {/* Locked preview cards */}
          <View style={styles.lockedStack}>
            <View style={[styles.lockedCard, { opacity: 0.5 }]}>
              <Text style={styles.lockedLabel}>Check-in consistency</Text>
            </View>
            <View style={[styles.lockedCard, { opacity: 0.35 }]}>
              <Text style={styles.lockedLabel}>Trigger patterns</Text>
            </View>
            <View style={[styles.lockedCard, { opacity: 0.2 }]}>
              <Text style={styles.lockedLabel}>Best days</Text>
            </View>
          </View>

          <CTAButton
            label="Unlock Insights"
            onPress={() => {
              // Analytics hook: premium_feature_tapped
              // TODO: Navigate to paywall when I2.2 is implemented
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          />
        </ScrollView>
      </Screen>
    );
  }

  // --- Premium Insufficient Data ---
  if (screenState === "premium_insufficient") {
    return (
      <Screen>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Insights</Text>
          <RangeSelector current={range} onChange={setRange} />
          <InsightEmptyState />
        </ScrollView>
      </Screen>
    );
  }

  // --- Premium Full ---
  const snap = snapshot!;

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Insights</Text>
        <RangeSelector current={range} onChange={setRange} />

        {/* Check-in consistency */}
        <InsightCard
          title="Check-in consistency"
          value={`${snap.checkinSuccess.successRate}%`}
          subtitle={`${snap.checkinSuccess.successCount} of ${snap.checkinSuccess.totalCheckins} check-ins kept`}
        />

        {/* Trigger breakdown */}
        {snap.triggerBreakdown.status === "ok" &&
          snap.triggerBreakdown.triggers &&
          snap.triggerBreakdown.triggers.length > 0 && (
            <InsightCard title="Top triggers">
              <InsightChartBars
                items={snap.triggerBreakdown.triggers.slice(0, 4).map((t) => ({
                  label: t.category.replace(/_/g, " "),
                  value: t.percentage,
                }))}
              />
            </InsightCard>
          )}

        {/* Weekly pattern */}
        {snap.weeklyPattern.status === "ok" &&
          snap.weeklyPattern.daySuccessRates && (
            <InsightCard title="Weekly pattern">
              <InsightChartBars
                items={snap.weeklyPattern.daySuccessRates.map((rate, i) => ({
                  label: WEEKDAY_LABELS[i],
                  value: rate,
                }))}
              />
            </InsightCard>
          )}

        {/* Focus completion */}
        {snap.focusCompletion.status === "ok" && (
          <InsightCard
            title="Focus blocks"
            value={`${snap.focusCompletion.completionRate}%`}
            subtitle={`${snap.focusCompletion.completedSessions} of ${snap.focusCompletion.totalSessions} completed`}
          />
        )}
      </ScrollView>
    </Screen>
  );
}

function RangeSelector({
  current,
  onChange,
}: {
  current: InsightTimeRange;
  onChange: (range: InsightTimeRange) => void;
}) {
  const ranges: InsightTimeRange[] = ["7d", "30d", "90d"];
  return (
    <View style={styles.rangeRow}>
      {ranges.map((r) => (
        <Pressable
          key={r}
          style={[styles.rangeChip, current === r && styles.rangeChipActive]}
          onPress={() => onChange(r)}
          accessibilityRole="radio"
          accessibilityState={{ selected: current === r }}
        >
          <Text
            style={[
              styles.rangeLabel,
              current === r && styles.rangeLabelActive,
            ]}
          >
            {r}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
  },
  rangeRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  rangeChip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    backgroundColor: "rgba(245, 242, 237, 0.06)",
  },
  rangeChipActive: {
    backgroundColor: colors.accent,
  },
  rangeLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
  },
  rangeLabelActive: {
    color: colors.background,
  },
  errorText: {
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
  },
  teaserCard: {
    backgroundColor: "rgba(91, 181, 162, 0.08)",
    borderRadius: 14,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: "rgba(91, 181, 162, 0.15)",
  },
  teaserTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
  },
  teaserBody: {
    fontSize: 14,
    color: colors.muted,
    lineHeight: 20,
  },
  lockedStack: {
    gap: spacing.sm,
  },
  lockedCard: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.md,
  },
  lockedLabel: {
    fontSize: 13,
    color: colors.muted,
    fontWeight: "600",
  },
});
