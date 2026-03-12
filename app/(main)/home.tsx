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
import ProgressivePromptCard from "../../src/ui/components/ProgressivePromptCard";
import { getItem, setItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import { createInitialStreak } from "../../src/features/pledge/streakMachine";
import { getRetroCheckinPromptEligibility } from "../../src/features/pledge/retroPrompt";
import { evaluateNextProgressivePrompt, snoozeProgressivePrompt, dismissProgressivePrompt, acceptProgressivePrompt } from "../../src/features/progressiveSetup/engine";
import { resolveHomePromptSlot } from "../../src/features/progressiveSetup/homePromptSlot";
import type { ProgressiveSetupState, ProgressiveSetupPrompt } from "../../src/features/progressiveSetup/contracts";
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
import { nowISO } from "../../src/utils/time";

type RetroPromptModel = {
  show: boolean;
  targetDateKey: string;
};

type HomeViewModel = {
  greeting: string;
  velaState: VelaState;
  streakCount: number;
  milestone: number;
  todayStatus: DailyStatus;
  pledgeText: string | null;
  whyText: string | null;
  nextCheckinTime: string | null;
  ctaLabel: string;
  ctaDisabled: boolean;
  retroPrompt: RetroPromptModel | null;
  progressivePrompt: ProgressiveSetupPrompt | null;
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

function getVisualMilestone(streakCount: number): number {
  if (streakCount >= 90) return 90;
  if (streakCount >= 30) return 30;
  return 0;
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

    // Evaluate progressive setup prompt
    const setupState = await getItem<ProgressiveSetupState>(
      STORAGE_KEYS.PROGRESSIVE_SETUP_STATE,
      { promptStates: {} },
    );
    const installDate = profile?.createdAt;
    const daysSinceInstall = installDate
      ? Math.floor((now.getTime() - new Date(installDate).getTime()) / 86_400_000)
      : 0;

    const engineResult = evaluateNextProgressivePrompt({
      input: {
        streakCount: streak.streakCount,
        missCount: 0, // TODO: derive from checkin history
        daysSinceInstall,
        isPremium: false, // TODO: read from premium cache in I1.x
        hasReminders: notifPrefs?.enabled ?? false,
        hasWidget: false, // TODO: read from widget state in J1.x
        hasFocusBlock: false, // TODO: read from focus state in G1.x
        hasWhySet: !!profile?.whyPrimary,
        todayCheckinStatus: streak.todayStatus,
        focusSessionsCompleted: 0, // TODO: read from focus state in G1.x
      },
      state: setupState,
      nowISO: nowISO(),
    });

    // Resolve prompt slot: retro wins over progressive
    const promptSlot = resolveHomePromptSlot({
      retroPromptAvailable: !!retroPrompt,
      progressivePrompt: engineResult.prompt,
    });

    setViewModel({
      greeting: getGreeting(profile?.firstName),
      velaState: getVelaStateFromStatus(streak.todayStatus),
      streakCount: streak.streakCount,
      milestone: getVisualMilestone(streak.streakCount),
      todayStatus: streak.todayStatus,
      pledgeText: null, // TODO: load from daily record
      whyText: profile?.whyPrimary ?? null,
      nextCheckinTime: notifPrefs?.eveningReminderTime ?? null,
      ctaLabel: getCTALabel(streak.todayStatus, isEveningWindow),
      ctaDisabled: isCTADisabled(streak.todayStatus, isEveningWindow),
      retroPrompt,
      progressivePrompt: promptSlot.progressivePrompt,
    });
  }, []);

  useEffect(() => {
    loadHomeState();
  }, [loadHomeState]);

  const handleProgressiveAccept = async (prompt: ProgressiveSetupPrompt) => {
    // Analytics: progressive_prompt_accepted
    const current = await getItem<ProgressiveSetupState>(
      STORAGE_KEYS.PROGRESSIVE_SETUP_STATE,
      { promptStates: {} },
    );
    const updated = acceptProgressivePrompt(current, prompt.id, nowISO());
    await setItem(STORAGE_KEYS.PROGRESSIVE_SETUP_STATE, updated);
    setViewModel((prev) => prev ? { ...prev, progressivePrompt: null } : prev);
    // TODO: Route to accept target when routes are wired
  };

  const handleProgressiveSnooze = async (prompt: ProgressiveSetupPrompt) => {
    // Analytics: progressive_prompt_snoozed
    const current = await getItem<ProgressiveSetupState>(
      STORAGE_KEYS.PROGRESSIVE_SETUP_STATE,
      { promptStates: {} },
    );
    // Default snooze: 3 days
    const snoozeUntil = new Date(Date.now() + 3 * 86_400_000).toISOString();
    const updated = snoozeProgressivePrompt(current, prompt.id, snoozeUntil);
    await setItem(STORAGE_KEYS.PROGRESSIVE_SETUP_STATE, updated);
    setViewModel((prev) => prev ? { ...prev, progressivePrompt: null } : prev);
  };

  const handleProgressiveDismiss = async (prompt: ProgressiveSetupPrompt) => {
    // Analytics: progressive_prompt_dismissed
    const current = await getItem<ProgressiveSetupState>(
      STORAGE_KEYS.PROGRESSIVE_SETUP_STATE,
      { promptStates: {} },
    );
    const updated = dismissProgressivePrompt(current, prompt.id);
    await setItem(STORAGE_KEYS.PROGRESSIVE_SETUP_STATE, updated);
    setViewModel((prev) => prev ? { ...prev, progressivePrompt: null } : prev);
  };

  if (!viewModel) return null;

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.greeting}>{viewModel.greeting}</Text>

        <View style={styles.velaSection}>
          <Vela state={viewModel.velaState} milestone={viewModel.milestone} size={140} />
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

        {/* Prompt slot — retro check-in wins over progressive setup */}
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
        ) : viewModel.progressivePrompt ? (
          <ProgressivePromptCard
            title={viewModel.progressivePrompt.title}
            body={viewModel.progressivePrompt.body}
            ctaLabel={viewModel.progressivePrompt.ctaLabel}
            premiumBadge={viewModel.progressivePrompt.premiumRelated}
            onAccept={() => handleProgressiveAccept(viewModel.progressivePrompt!)}
            onSnooze={viewModel.progressivePrompt.snoozable ? () => handleProgressiveSnooze(viewModel.progressivePrompt!) : undefined}
            onDismiss={viewModel.progressivePrompt.dismissible ? () => handleProgressiveDismiss(viewModel.progressivePrompt!) : undefined}
          />
        ) : null}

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
