/**
 * Screen 15 — Onboarding Complete.
 * Celebration with Lottie Vela.
 */
import { useEffect, useCallback } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import Vela from "../../src/ui/components/Vela";
import OnboardingProgressBar from "../../src/ui/components/OnboardingProgressBar";
import { savePartialOnboardingState } from "../../src/features/onboarding/state";
import { getItem, setItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import { trackEvent } from "../../src/core/analytics/tracker";
import type { UserProfileLocal } from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

export default function CompleteScreen() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      await savePartialOnboardingState({ completed: true });

      const profile = await getItem<Partial<UserProfileLocal>>(
        STORAGE_KEYS.USER_PROFILE,
        {},
      );
      await setItem(STORAGE_KEYS.USER_PROFILE, {
        ...profile,
        onboardingCompleted: true,
      });

      trackEvent("onboarding_completed", {});
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    })();
  }, []);

  const handleContinue = useCallback(() => {
    router.replace("/(main)/home");
  }, [router]);

  return (
    <Screen centered>
      <OnboardingProgressBar currentStep="complete" />
      <View style={styles.content}>
        <Vela state="celebrate" size={160} />
        <Text style={styles.title}>You're ready</Text>
        <Text style={styles.subtitle}>
          Your flame is lit. Come back tonight to check in.
        </Text>
      </View>
      <View style={styles.footer}>
        <CTAButton label="Begin My Journey" onPress={handleContinue} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.amber,
    textAlign: "center",
    marginTop: spacing.xl,
  },
  subtitle: {
    fontSize: 17,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: spacing.lg,
  },
  footer: {
    paddingBottom: spacing.lg,
  },
});
