/**
 * Screen 8 — Personal Plan Summary.
 * Shows personalized summary from survey data.
 */
import { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import Vela from "../../src/ui/components/Vela";
import OnboardingProgressBar from "../../src/ui/components/OnboardingProgressBar";
import { getSurveyData, getFormattedDetoxTargets } from "../../src/features/onboarding/surveyData";
import { advanceOnboardingStep } from "../../src/features/onboarding/state";
import { getItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import type { UserProfileLocal } from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

export default function PersonalPlanScreen() {
  const router = useRouter();
  const [detoxLabel, setDetoxLabel] = useState("");
  const [whyLabel, setWhyLabel] = useState("");
  const [timeLabel, setTimeLabel] = useState("");

  useEffect(() => {
    (async () => {
      const survey = await getSurveyData();
      const profile = await getItem<Partial<UserProfileLocal>>(
        STORAGE_KEYS.USER_PROFILE,
        {},
      );
      setDetoxLabel(getFormattedDetoxTargets(survey.detoxTargets ?? []));
      setWhyLabel(profile.whyShort ?? profile.whyPrimary ?? "");
      setTimeLabel(survey.dailyTimeLost ?? "");
    })();
  }, []);

  const handleNext = async () => {
    await advanceOnboardingStep("science_benefits");
    router.push("/(onboarding)/science-benefits");
  };

  return (
    <Screen>
      <OnboardingProgressBar currentStep="personal_plan" />
      <View style={styles.content}>
        <Vela state="lit" size={100} />
        <Text style={styles.title}>Your personal plan</Text>

        {detoxLabel ? (
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Detoxing from</Text>
            <Text style={styles.cardValue}>{detoxLabel}</Text>
          </View>
        ) : null}

        {whyLabel ? (
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Your why</Text>
            <Text style={styles.cardValue}>{whyLabel}</Text>
          </View>
        ) : null}

        {timeLabel ? (
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Reclaiming</Text>
            <Text style={styles.cardValue}>{timeLabel} every day</Text>
          </View>
        ) : null}

        <Text style={styles.stat}>
          People who set a clear intention are 2.5x more likely to maintain their streak.
        </Text>
      </View>
      <CTAButton label="Next" onPress={handleNext} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
    paddingTop: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    letterSpacing: -0.3,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  card: {
    width: "100%",
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardLabel: {
    fontSize: 13,
    color: colors.muted,
    fontWeight: "500",
    marginBottom: spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cardValue: {
    fontSize: 17,
    color: colors.text,
    fontWeight: "600",
  },
  stat: {
    fontSize: 14,
    color: colors.muted,
    fontStyle: "italic",
    textAlign: "center",
    marginTop: spacing.lg,
    lineHeight: 20,
    paddingHorizontal: spacing.md,
  },
});
