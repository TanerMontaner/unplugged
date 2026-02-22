/**
 * Home screen — the daily ritual surface.
 * Shows Vela, streak, pledge card, why card, and a state-dependent CTA.
 * Includes retro check-in banner when eligible.
 */
import { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import Vela from "../../src/ui/components/Vela";
import StreakRing from "../../src/ui/components/StreakRing";
import PledgeCard from "../../src/ui/components/PledgeCard";
import WhyCard from "../../src/ui/components/WhyCard";
import CTAButton from "../../src/ui/components/CTAButton";
import { getItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import { createInitialStreak } from "../../src/features/pledge/streakMachine";
import { getRetroCheckinPromptEligibility } from "../../src/features/pledge/retroPrompt";
import type {
  StreakState,
  DailyStatus,
  VelaState,
  UserProfileLocal,
  NotificationPreferences,
} from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";
import { getTodayLocalDateKey } from "../../src/utils/date";

type RetroPromptModel = {
  show: boolean;
  targetDateKey: string;
};

type HomeViewModel = {
  greeting: string;
  velaState: VelaState;
  streakCount: number;
  todayStatus: DailyStatus;
  pledgeText: string | null;
  whyText: string | null;
  nextCheckinTime: string | null;
  ctaLabel: string;
  ctaDisabled: boolean;
  retroPrompt: RetroPromptModel | null;
};

function getGreeting(firstName?: string): string {
  const hour = new Date().getHours();
  let timeGreeting: string;
  if (hour < 12) {
    timeGreeting = "Good morning";
  } else if (hour < 17) {
    timeGreeting = "Good afternoon";
  } else {
    timeGreeting = "Good evening";
  }
  return firstName ? `${timeGreeting}, ${firstName}` : timeGreeting;
}

function getVelaStateFromStatus(status: DailyStatus): VelaState {
  switch (status) {
    case "unpledged":
      return "idle";
    case "pledged":
      return "lit";
    case "checked_yes":
      return "steady";
    case "checked_no":
      return "dim";
  }
}

function getCTALabel(status: DailyStatus, isEveningWindow: boolean): string {
  switch (status) {
    case "unpledged":
      return "Take My Pledge";
    case "pledged":
      return isEveningWindow ? "Check in tonight" : "Promise Made \u2713";
    case "checked_yes":
      return "Day complete \u2713";
    case "checked_no":
      return "Day complete \u2713";
  }
}

function isCTADisabled(status: DailyStatus, isEveningWindow: boolean): boolean {
  if (status === "checked_yes" || status === "checked_no") return true;
  if (status === "pledged" && !isEveningWindow) return true;
  return false;
}

export default function HomeScreen() {
  const router = useRouter();
  const [viewModel, setViewModel] = useState<HomeViewModel | null>(null);

  const loadHomeState = useCallback(async () => {
    const streak = await getItem<StreakState>(
      STORAGE_KEYS.STREAK_STATE,
      createInitialStreak(),
    );
    const profile = await getItem<UserProfileLocal | null>(
      STORAGE_KEYS.USER_PROFILE,
      null,
    );
    const notifPrefs = await getItem<NotificationPreferences | null>(
      STORAGE_KEYS.NOTIFICATION_PREFS,
      null,
    );

    const now = new Date();
    const isEveningWindow = now.getHours() >= 18;
    const currentLocalDate = getTodayLocalDateKey();

    // Check retro prompt eligibility
    const retroResult = getRetroCheckinPromptEligibility({
      state: streak,
      currentLocalDate,
      currentLocalHour: now.getHours(),
    });
    const retroPrompt: RetroPromptModel | null =
      retroResult.show && retroResult.targetDateKey
        ? { show: true, targetDateKey: retroResult.targetDateKey }
        : null;

    setViewModel({
      greeting: getGreeting(profile?.firstName),
      velaState: getVelaStateFromStatus(streak.todayStatus),
      streakCount: streak.streakCount,
      todayStatus: streak.todayStatus,
      pledgeText: null, // TODO: load from daily record
      whyText: profile?.whyPrimary ?? null,
      nextCheckinTime: notifPrefs?.eveningReminderTime ?? null,
      ctaLabel: getCTALabel(streak.todayStatus, isEveningWindow),
      ctaDisabled: isCTADisabled(streak.todayStatus, isEveningWindow),
      retroPrompt,
    });
  }, []);

  useEffect(() => {
    loadHomeState();
  }, [loadHomeState]);

  if (!viewModel) return null;

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.greeting}>{viewModel.greeting}</Text>

        <View style={styles.velaSection}>
          <Vela state={viewModel.velaState} size={140} />
          <View style={styles.streakRow}>
            <StreakRing count={viewModel.streakCount} size={72} />
          </View>
        </View>

        {viewModel.pledgeText && (
          <PledgeCard pledgeText={viewModel.pledgeText} />
        )}

        {viewModel.whyText && (
          <WhyCard whyText={viewModel.whyText} />
        )}

        {viewModel.nextCheckinTime && viewModel.todayStatus === "pledged" && (
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Evening check-in</Text>
            <Text style={styles.infoValue}>{viewModel.nextCheckinTime}</Text>
          </View>
        )}

        {/* Retro check-in banner — suppresses progressive prompt slot when shown */}
        {viewModel.retroPrompt ? (
          <Pressable
            style={styles.retroBanner}
            onPress={() => {
              router.push({
                pathname: "/(main)/checkin",
                params: { targetDateKey: viewModel.retroPrompt!.targetDateKey },
              });
            }}
            accessibilityRole="button"
            accessibilityLabel="Check in for yesterday"
          >
            <Text style={styles.retroTitle}>Yesterday's check-in</Text>
            <Text style={styles.retroBody}>
              You pledged yesterday but didn't check in. Still want to?
            </Text>
            <Text style={styles.retroCTA}>Check in for yesterday</Text>
          </Pressable>
        ) : (
          <>
            {/* Placeholder: progressive setup prompt slot */}
          </>
        )}

        {/* Placeholder: next milestone summary */}
        <View style={styles.placeholder} />

        {/* Placeholder: focus block entry point */}
      </ScrollView>

      <View style={styles.ctaContainer}>
        <CTAButton
          label={viewModel.ctaLabel}
          onPress={() => {
            // TODO: Wire pledge action in D1.2, check-in routing in D2.1
          }}
          disabled={viewModel.ctaDisabled}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  greeting: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  velaSection: {
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  streakRow: {
    alignItems: "center",
  },
  infoCard: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.muted,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  retroBanner: {
    backgroundColor: "rgba(232, 168, 56, 0.1)",
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(232, 168, 56, 0.25)",
  },
  retroTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.amber,
    marginBottom: spacing.xs,
  },
  retroBody: {
    fontSize: 14,
    color: colors.muted,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  retroCTA: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.accent,
  },
  placeholder: {
    // Intentionally empty — slot for future milestone/focus block
  },
  ctaContainer: {
    paddingTop: spacing.sm,
  },
});
