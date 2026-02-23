/**
 * Screen 14 — Evening Ritual Setup.
 * "When should Vela check in tonight?"
 * Time picker -> "Enable reminders" CTA -> permission request.
 *
 * CRITICAL: Permission is ONLY requested when user taps "Enable reminders".
 * Never on screen load, never automatically.
 */
import { useState, useCallback } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import OnboardingProgressBar from "../../src/ui/components/OnboardingProgressBar";
import {
  requestNotificationPermission,
  canScheduleNotifications,
} from "../../src/core/notifications/permissions";
import { scheduleDailyReminders } from "../../src/core/notifications/scheduler";
import {
  savePartialOnboardingState,
  advanceOnboardingStep,
} from "../../src/features/onboarding/state";
import { getItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import type { UserProfileLocal } from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

const DEFAULT_EVENING_TIME = "20:00";

const TIME_OPTIONS = [
  { label: "7:00 PM", value: "19:00" },
  { label: "8:00 PM", value: "20:00" },
  { label: "9:00 PM", value: "21:00" },
  { label: "10:00 PM", value: "22:00" },
  { label: "11:00 PM", value: "23:00" },
  { label: "12:00 AM", value: "00:00" },
  { label: "1:00 AM", value: "01:00" },
  { label: "2:00 AM", value: "02:00" },
] as const;

export default function ReminderTimeScreen() {
  const router = useRouter();
  const [selectedTime, setSelectedTime] = useState(DEFAULT_EVENING_TIME);
  const [permissionState, setPermissionState] = useState<
    "idle" | "requesting" | "granted" | "denied"
  >("idle");

  const handleEnableReminders = useCallback(async () => {
    setPermissionState("requesting");

    const result = await requestNotificationPermission();

    if (canScheduleNotifications(result.status)) {
      setPermissionState("granted");

      const profile = await getItem<Partial<UserProfileLocal>>(
        STORAGE_KEYS.USER_PROFILE,
        {},
      );

      await scheduleDailyReminders({
        morningTime: "08:00",
        morningEnabled: true,
        eveningTime: selectedTime,
        eveningEnabled: true,
        whyShort: profile.whyShort,
      });

      await savePartialOnboardingState({ reminderTimeSet: true });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      await advanceOnboardingStep("complete");
      router.push("/(onboarding)/complete");
    } else {
      setPermissionState("denied");
    }
  }, [selectedTime, router]);

  const handleSkip = useCallback(async () => {
    await advanceOnboardingStep("complete");
    router.push("/(onboarding)/complete");
  }, [router]);

  const handleContinueDenied = useCallback(async () => {
    await advanceOnboardingStep("complete");
    router.push("/(onboarding)/complete");
  }, [router]);

  return (
    <Screen>
      <OnboardingProgressBar currentStep="reminder_time" />
      <View style={styles.content}>
        <Text style={styles.title}>When should Vela{"\n"}check in tonight?</Text>
        <Text style={styles.context}>
          A gentle evening nudge helps you reflect on your day.
        </Text>
        <Text style={styles.stat}>
          People with reminders keep their streak 3x longer.
        </Text>

        <View style={styles.timeOptions}>
          {TIME_OPTIONS.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => setSelectedTime(option.value)}
              style={[
                styles.timeChip,
                selectedTime === option.value && styles.timeChipSelected,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedTime === option.value }}
            >
              <Text
                style={[
                  styles.timeChipText,
                  selectedTime === option.value && styles.timeChipTextSelected,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {permissionState === "denied" && (
          <View style={styles.deniedCard}>
            <Text style={styles.deniedText}>
              No worries — you can check in manually anytime. You can enable
              reminders later in Settings.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        {permissionState === "denied" ? (
          <CTAButton label="Continue" onPress={handleContinueDenied} />
        ) : (
          <>
            <CTAButton
              label="Enable Reminders"
              onPress={handleEnableReminders}
              disabled={permissionState === "requesting"}
            />
            <Pressable
              onPress={handleSkip}
              style={styles.skipButton}
              accessibilityRole="button"
            >
              <Text style={styles.skipText}>
                I'll check in manually
              </Text>
            </Pressable>
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.3,
    marginBottom: spacing.sm,
  },
  context: {
    fontSize: 17,
    color: colors.muted,
    lineHeight: 24,
    marginBottom: spacing.xs,
  },
  stat: {
    fontSize: 14,
    color: colors.accent,
    fontWeight: "600",
    marginBottom: spacing.xl,
  },
  timeOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  timeChip: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.muted,
  },
  timeChipSelected: {
    borderColor: colors.accent,
    backgroundColor: "rgba(91, 181, 162, 0.12)",
  },
  timeChipText: {
    fontSize: 15,
    color: colors.text,
  },
  timeChipTextSelected: {
    color: colors.accent,
    fontWeight: "600",
  },
  deniedCard: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  deniedText: {
    fontSize: 15,
    color: colors.muted,
    lineHeight: 22,
  },
  footer: {
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  skipButton: {
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  skipText: {
    fontSize: 15,
    color: colors.muted,
  },
});
