/**
 * Screen 5 — Prior Attempts.
 * Single-select with contextual micro-insight.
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
  { id: "many", label: "Yes, many times" },
  { id: "once", label: "Yes, once or twice" },
  { id: "first", label: "No, this is my first try" },
];

const INSIGHTS: Record<string, string> = {
  many: "Most people try 3+ times before finding something that sticks. Unplugged is designed to be different.",
  once: "Starting again takes courage. This time, you'll have Vela by your side.",
  first: "You're ahead of most people. Starting is the hardest part.",
};

export default function PriorAttemptsScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);

  const handleNext = async () => {
    if (!selected) return;
    await saveSurveyField("priorAttempts", selected);
    await advanceOnboardingStep("why");
    trackEvent("onboarding_prior_attempts", { answer: selected });
    router.push("/(onboarding)/why");
  };

  return (
    <Screen>
      <OnboardingProgressBar currentStep="prior_attempts" />
      <Text style={styles.title}>Have you tried to cut back{"\n"}before?</Text>
      <View style={styles.list}>
        {OPTIONS.map((o) => (
          <SurveyCard
            key={o.id}
            label={o.label}
            selected={selected === o.id}
            onPress={() => setSelected(o.id)}
          />
        ))}
      </View>
      {selected && (
        <View style={styles.insightCard}>
          <Text style={styles.insightText}>{INSIGHTS[selected]}</Text>
        </View>
      )}
      <View style={styles.spacer} />
      <CTAButton label="Next" onPress={handleNext} disabled={!selected} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.3,
    marginBottom: spacing.lg,
  },
  list: {
    marginBottom: spacing.md,
  },
  insightCard: {
    backgroundColor: "rgba(91, 181, 162, 0.08)",
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  insightText: {
    fontSize: 15,
    color: colors.accent,
    lineHeight: 22,
    fontStyle: "italic",
  },
  spacer: {
    flex: 1,
  },
});
