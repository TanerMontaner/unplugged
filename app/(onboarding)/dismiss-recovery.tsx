/**
 * Screen 12b — Dismiss Recovery.
 * Soft recovery after paywall dismiss.
 */
import { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import Vela from "../../src/ui/components/Vela";
import { advanceOnboardingStep, savePartialOnboardingState } from "../../src/features/onboarding/state";
import { getItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import { trackEvent } from "../../src/core/analytics/tracker";
import type { UserProfileLocal } from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

export default function DismissRecoveryScreen() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");

  useEffect(() => {
    (async () => {
      const profile = await getItem<Partial<UserProfileLocal>>(
        STORAGE_KEYS.USER_PROFILE,
        {},
      );
      setFirstName(profile.firstName ?? "");
      trackEvent("paywall_recovery_shown", {});
    })();
  }, []);

  const title = firstName ? `No pressure, ${firstName}.` : "No pressure.";

  const handleFreeTrial = async () => {
    trackEvent("paywall_recovery_converted", { plan: "yearly" });
    await savePartialOnboardingState({ paywallResult: "subscribed" });
    await advanceOnboardingStep("first_pledge");
    router.push("/(onboarding)/first-pledge");
  };

  const handleContinueFree = async () => {
    trackEvent("paywall_recovery_dismissed", {});
    await savePartialOnboardingState({ paywallResult: "dismissed" });
    await advanceOnboardingStep("first_pledge");
    router.push("/(onboarding)/first-pledge");
  };

  return (
    <Screen>
      <View style={styles.content}>
        <Vela state="patient" size={120} />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>
          You'll still get the core experience for free — daily pledges, streak tracking, and Vela by your side.{"\n\n"}
          Premium unlocks custom pledges, insights, widgets, and more whenever you're ready.
        </Text>
      </View>
      <View style={styles.footer}>
        <CTAButton label="Start Free Trial" onPress={handleFreeTrial} />
        <CTAButton
          label="Continue for Free"
          variant="secondary"
          onPress={handleContinueFree}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  body: {
    fontSize: 16,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 24,
  },
  footer: {
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
});
