/**
 * Screen 2 — Detox Targets.
 * Multi-select survey: what do you want to unplug from?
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

const TARGETS = [
  { id: "social_media", label: "Social media (Instagram, TikTok, X)" },
  { id: "shorts_reels", label: "Shorts / Reels" },
  { id: "gaming", label: "Gaming" },
  { id: "news", label: "News / Doomscrolling" },
  { id: "youtube_streaming", label: "YouTube / Streaming" },
  { id: "dating_apps", label: "Dating apps" },
  { id: "all_screens", label: "All screens in general" },
];

export default function DetoxTargetsScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleTarget = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleNext = async () => {
    const targets = Array.from(selected);
    await saveSurveyField("detoxTargets", targets);
    await advanceOnboardingStep("time_lost");
    trackEvent("onboarding_detox_targets", {
      targets,
      count: targets.length,
    });
    router.push("/(onboarding)/time-lost");
  };

  return (
    <Screen>
      <OnboardingProgressBar currentStep="detox_targets" />
      <Text style={styles.title}>What do you want to{"\n"}unplug from?</Text>
      <Text style={styles.subtitle}>Pick all that apply.</Text>
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {TARGETS.map((t) => (
          <SurveyCard
            key={t.id}
            label={t.label}
            selected={selected.has(t.id)}
            onPress={() => toggleTarget(t.id)}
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
