/**
 * Screen 5 — Evening Ritual Setup.
 * "When should Vela check in tonight?"
 * Time picker → "Enable reminders" CTA → permission request.
 * "Skip / I'll check in manually" path works fully.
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

/** Default evening reminder time. */
const DEFAULT_EVENING_TIME = "20:00";

/** Available time options for the picker. */
const TIME_OPTIONS = [
  { label: "7:00 PM", value: "19:00" },
  { label: "8:00 PM", value: "20:00" },
  { label: "9:00 PM", value: "21:00" },
  { label: "10:00 PM", value: "22:00" },
] as const;

export default function ReminderTimeScreen() {
  const router = useRouter();
  const [selectedTime, setSelectedTime] = useState(DEFAULT_EVENING_TIME);
  const [permissionState, setPermissionState] = useState<
    "idle" | "requesting" | "granted" | "denied"
  >("idle");

  const handleEnableReminders = useCallback(async () => {
    setPermissionState("requesting");

    // Request permission — ONLY here, on explicit user action
    const result = await requestNotificationPermission();

    if (canScheduleNotifications(result.status)) {
      setPermissionState("granted");

      // Get user's why for personalized reminders
      const profile = await getItem<Partial<UserProfileLocal>>(
        STORAGE_KEYS.USER_PROFILE,
        {},
      );

      // Schedule evening reminder
      await scheduleDailyReminders({
        morningTime: "08:00",
        morningEnabled: true,
        eveningTime: selectedTime,
        eveningEnabled: true,
        whyShort: profile.whyShort,
      });

      await savePartialOnboardingState({ reminderTimeSet: true });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Navigate to complete
      await advanceOnboardingStep("complete");
      router.push("/(onboarding)/complete");
    } else {
      setPermissionState("denied");
    }
  }, [selectedTime, router]);

  const handleSkip = useCallback(async () => {
    // Skip path — no reminders, onboarding still completes
    await advanceOnboardingStep("complete");
    router.push("/(onboarding)/complete");
  }, [router]);

  const handleContinueDenied = useCallback(async () => {
    // User denied permission — continue without reminders
    await advanceOnboardingStep("complete");
    router.push("/(onboarding)/complete");
  }, [router]);

  return (
    <Screen>
      <View style={styles.content}>
        <Text style={styles.title}>When should Vela check in tonight?</Text>
        <Text style={styles.subtitle}>
          A gentle nudge to reflect on your day.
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
    paddingTop: spacing.xxxl,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.3,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 17,
    color: colors.muted,
    lineHeight: 24,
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
