/**
 * Screen 12a — Paywall.
 * Three pricing tiers with trial timeline.
 * RevenueCat purchase flow (stubbed until API keys configured).
 */
import { useState, useEffect } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import Vela from "../../src/ui/components/Vela";
import PricingCard from "../../src/ui/components/PricingCard";
import TrialTimeline from "../../src/ui/components/TrialTimeline";
import { advanceOnboardingStep } from "../../src/features/onboarding/state";
import { savePartialOnboardingState } from "../../src/features/onboarding/state";
import { getItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import { trackEvent } from "../../src/core/analytics/tracker";
import type { UserProfileLocal } from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

type Plan = "weekly" | "monthly" | "yearly";

export default function PaywallScreen() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<Plan>("yearly");
  const [firstName, setFirstName] = useState("");

  useEffect(() => {
    (async () => {
      const profile = await getItem<Partial<UserProfileLocal>>(
        STORAGE_KEYS.USER_PROFILE,
        {},
      );
      setFirstName(profile.firstName ?? "");
      trackEvent("paywall_shown", { trigger: "onboarding" });
    })();
  }, []);

  const headline = firstName
    ? `${firstName}, your plan is ready`
    : "Your plan is ready";

  const handleSubscribe = async () => {
    trackEvent("paywall_plan_selected", { plan: selectedPlan });
    // TODO: Wire RevenueCat purchase flow when API keys configured
    await savePartialOnboardingState({ paywallResult: "subscribed" });
    await advanceOnboardingStep("first_pledge");
    router.push("/(onboarding)/first-pledge");
  };

  const handleDismiss = async () => {
    trackEvent("paywall_dismissed", { trigger: "onboarding" });
    router.push("/(onboarding)/dismiss-recovery");
  };

  return (
    <Screen>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.velaRow}>
          <Vela state="lit" size={100} />
        </View>
        <Text style={styles.headline}>{headline}</Text>

        <View style={styles.benefits}>
          <Text style={styles.benefit}>{"\u2726"}  Unlimited streak tracking</Text>
          <Text style={styles.benefit}>{"\u2726"}  Custom pledges & insights</Text>
          <Text style={styles.benefit}>{"\u2726"}  Priority support</Text>
        </View>

        <TrialTimeline />

        <View style={styles.plans}>
          <PricingCard
            plan="weekly"
            price="$4.99/wk"
            selected={selectedPlan === "weekly"}
            onPress={() => setSelectedPlan("weekly")}
          />
          <PricingCard
            plan="monthly"
            price="$7.99/mo"
            selected={selectedPlan === "monthly"}
            onPress={() => setSelectedPlan("monthly")}
          />
          <PricingCard
            plan="yearly"
            price="$49.99/yr"
            perMonth="$4.17/mo"
            badge="Best value"
            trialLabel="7-day free trial"
            selected={selectedPlan === "yearly"}
            onPress={() => setSelectedPlan("yearly")}
          />
        </View>

        <Text style={styles.anchor}>Less than a streaming subscription...</Text>
      </ScrollView>

      <View style={styles.footer}>
        <CTAButton label="Start Free Trial" onPress={handleSubscribe} />
        <Pressable onPress={handleDismiss} style={styles.dismissButton}>
          <Text style={styles.dismissText}>Not now</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.md,
  },
  velaRow: {
    alignItems: "center",
    marginBottom: spacing.md,
  },
  headline: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    letterSpacing: -0.3,
    marginBottom: spacing.lg,
  },
  benefits: {
    marginBottom: spacing.lg,
  },
  benefit: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 28,
  },
  plans: {
    flexDirection: "row",
    marginBottom: spacing.md,
  },
  anchor: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
    fontStyle: "italic",
  },
  footer: {
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  dismissButton: {
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  dismissText: {
    fontSize: 15,
    color: colors.muted,
  },
});
