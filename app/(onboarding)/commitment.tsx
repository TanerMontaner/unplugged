/**
 * Screen 11 — Commitment.
 * Hold-to-commit gesture. Vela celebrates on commit.
 */
import { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import Vela from "../../src/ui/components/Vela";
import HoldToCommitButton from "../../src/ui/components/HoldToCommitButton";
import OnboardingProgressBar from "../../src/ui/components/OnboardingProgressBar";
import { getSurveyData, saveSurveyField } from "../../src/features/onboarding/surveyData";
import { advanceOnboardingStep } from "../../src/features/onboarding/state";
import { getItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import { trackEvent } from "../../src/core/analytics/tracker";
import type { UserProfileLocal, VelaState } from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

export default function CommitmentScreen() {
  const router = useRouter();
  const [firstName, setFirstName] = useState<string | undefined>();
  const [days, setDays] = useState(7);
  const [velaState, setVelaState] = useState<VelaState>("attentive");
  const [committed, setCommitted] = useState(false);

  useEffect(() => {
    (async () => {
      const profile = await getItem<Partial<UserProfileLocal>>(
        STORAGE_KEYS.USER_PROFILE,
        {},
      );
      const survey = await getSurveyData();
      setFirstName(profile.firstName);
      setDays(survey.targetStreakDays ?? 7);
    })();
  }, []);

  const commitmentText = firstName
    ? `I, ${firstName}, commit to ${days} days of choosing presence over scrolling.`
    : `I commit to ${days} days of choosing presence over scrolling.`;

  const handleCommit = useCallback(async () => {
    setCommitted(true);
    setVelaState("celebrate");

    await saveSurveyField("commitmentMade", true);
    await saveSurveyField("commitmentText", commitmentText);
    await advanceOnboardingStep("paywall");
    trackEvent("onboarding_commitment_signed", {
      days,
      hasName: !!firstName,
    });

    setTimeout(() => {
      router.push("/(onboarding)/paywall");
    }, 1500);
  }, [commitmentText, days, firstName, router]);

  return (
    <Screen>
      <OnboardingProgressBar currentStep="commitment" />
      <View style={styles.content}>
        <Vela state={velaState} size={120} />
        <Text style={styles.title}>
          {committed ? "You're committed" : "Sign your commitment"}
        </Text>
        <View style={styles.commitCard}>
          <Text style={styles.commitText}>{commitmentText}</Text>
        </View>
        {!committed && <HoldToCommitButton onCommit={handleCommit} />}
        {!committed && (
          <Text style={styles.hint}>Press and hold to sign</Text>
        )}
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
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  commitCard: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    width: "100%",
  },
  commitText: {
    fontSize: 19,
    fontWeight: "600",
    fontStyle: "italic",
    color: colors.text,
    textAlign: "center",
    lineHeight: 28,
  },
  hint: {
    fontSize: 13,
    color: colors.muted,
    marginTop: spacing.md,
  },
});
