/**
 * Screen 6 — Onboarding Complete.
 * Brief celebration, then route to main app.
 * No paywall — design doc rule: no paywall in onboarding.
 */
import { useEffect, useCallback } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import Vela from "../../src/ui/components/Vela";
import { savePartialOnboardingState } from "../../src/features/onboarding/state";
import { getItem, setItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import type { UserProfileLocal } from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

export default function CompleteScreen() {
  const router = useRouter();

  useEffect(() => {
    // Mark onboarding as fully complete
    (async () => {
      await savePartialOnboardingState({ completed: true });

      // Also update user profile
      const profile = await getItem<Partial<UserProfileLocal>>(
        STORAGE_KEYS.USER_PROFILE,
        {},
      );
      await setItem(STORAGE_KEYS.USER_PROFILE, {
        ...profile,
        onboardingCompleted: true,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    })();
  }, []);

  const handleContinue = useCallback(() => {
    router.replace("/(main)/home");
  }, [router]);

  return (
    <Screen centered>
      <View style={styles.content}>
        <Vela state="lit" size={160} />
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
