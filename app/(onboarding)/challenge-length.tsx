/**
 * Screen 10 — Challenge Length.
 * Single-select: how many days?
 */
import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import SurveyCard from "../../src/ui/components/SurveyCard";
import CTAButton from "../../src/ui/components/CTAButton";
import OnboardingProgressBar from "../../src/ui/components/OnboardingProgressBar";
import { saveSurveyField } from "../../src/features/onboarding/surveyData";
import { advanceOnboardingStep } from "../../src/features/onboarding/state";
import { trackEvent } from "../../src/core/analytics/tracker";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

const OPTIONS = [
  { days: 7, label: "7 days — starter" },
  { days: 14, label: "14 days — committed" },
  { days: 30, label: "30 days — all in" },
];

export default function ChallengeLengthScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<number | null>(null);

  const handleNext = async () => {
    if (selected === null) return;
    await saveSurveyField("targetStreakDays", selected);
    await advanceOnboardingStep("commitment");
    trackEvent("onboarding_challenge_set", { days: selected });
    router.push("/(onboarding)/commitment");
  };

  return (
    <Screen>
      <OnboardingProgressBar currentStep="challenge_length" />
      <Text style={styles.title}>How long do you{"\n"}want to go?</Text>
      <Text style={styles.subtitle}>
        Pick a challenge length. Each day you keep{"\n"}your pledge, your streak grows.
      </Text>
      <View style={styles.list}>
        {OPTIONS.map((o) => (
          <SurveyCard
            key={o.days}
            label={o.label}
            selected={selected === o.days}
            onPress={() => setSelected(o.days)}
          />
        ))}
      </View>
      <View style={styles.spacer} />
      <CTAButton label="Next" onPress={handleNext} disabled={selected === null} />
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  list: {
    marginBottom: spacing.md,
  },
  spacer: {
    flex: 1,
  },
});
