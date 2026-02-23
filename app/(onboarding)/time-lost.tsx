/**
 * Screen 3 — Time Lost.
 * Single-select: how much time per day do you lose?
 */
import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import SurveyCard from "../../src/ui/components/SurveyCard";
import CTAButton from "../../src/ui/components/CTAButton";
import OnboardingProgressBar from "../../src/ui/components/OnboardingProgressBar";
import Vela from "../../src/ui/components/Vela";
import { saveSurveyField } from "../../src/features/onboarding/surveyData";
import { advanceOnboardingStep } from "../../src/features/onboarding/state";
import { trackEvent } from "../../src/core/analytics/tracker";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";
import type { VelaState } from "../../src/types";

const OPTIONS = [
  { id: "1-2h", label: "1–2 hours" },
  { id: "2-4h", label: "2–4 hours" },
  { id: "4-6h", label: "4–6 hours" },
  { id: "6+h", label: "6+ hours — it's bad" },
];

const HIGH_TIME = new Set(["4-6h", "6+h"]);

export default function TimeLostScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);

  const velaState: VelaState = selected && HIGH_TIME.has(selected) ? "react-dim" : "idle";

  const handleNext = async () => {
    if (!selected) return;
    await saveSurveyField("dailyTimeLost", selected);
    await advanceOnboardingStep("life_impact");
    trackEvent("onboarding_time_lost", { hours: selected });
    router.push("/(onboarding)/life-impact");
  };

  return (
    <Screen>
      <OnboardingProgressBar currentStep="time_lost" />
      <View style={styles.velaRow}>
        <Vela state={velaState} size={80} />
      </View>
      <Text style={styles.title}>How much time do you{"\n"}lose each day?</Text>
      <Text style={styles.subtitle}>Be honest — no judgement.</Text>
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
      <CTAButton label="Next" onPress={handleNext} disabled={!selected} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  velaRow: {
    alignItems: "center",
    marginBottom: spacing.md,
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
    marginBottom: spacing.lg,
  },
  list: {
    flex: 1,
    marginBottom: spacing.md,
  },
});
