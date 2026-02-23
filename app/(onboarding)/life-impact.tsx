/**
 * Screen 4 — Life Impact.
 * Multi-select: how does screen time affect you?
 */
import { useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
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

const IMPACTS = [
  { id: "focus", label: "I can't focus on what matters" },
  { id: "sleep", label: "My sleep is terrible" },
  { id: "anxiety", label: "I feel anxious or drained" },
  { id: "relationships", label: "My relationships suffer" },
  { id: "potential", label: "I'm not reaching my potential" },
  { id: "time", label: "I waste time I can't get back" },
];

export default function LifeImpactScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleImpact = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleNext = async () => {
    const impacts = Array.from(selected);
    await saveSurveyField("lifeImpacts", impacts);
    await advanceOnboardingStep("prior_attempts");
    trackEvent("onboarding_life_impacts", {
      impacts,
      count: impacts.length,
    });
    router.push("/(onboarding)/prior-attempts");
  };

  return (
    <Screen>
      <OnboardingProgressBar currentStep="life_impact" />
      <Text style={styles.title}>How does this affect{"\n"}your life?</Text>
      <Text style={styles.subtitle}>Pick all that resonate.</Text>
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {IMPACTS.map((i) => (
          <SurveyCard
            key={i.id}
            label={i.label}
            selected={selected.has(i.id)}
            onPress={() => toggleImpact(i.id)}
          />
        ))}
      </ScrollView>
      <CTAButton
        label="Next"
        onPress={handleNext}
        disabled={selected.size === 0}
      />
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
    marginBottom: spacing.lg,
  },
  list: {
    flex: 1,
    marginBottom: spacing.md,
  },
});
