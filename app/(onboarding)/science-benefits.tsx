/**
 * Screen 9 — Science Benefits.
 * Three evidence-based cards with hedged language.
 */
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import OnboardingProgressBar from "../../src/ui/components/OnboardingProgressBar";
import { advanceOnboardingStep } from "../../src/features/onboarding/state";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

const BENEFITS = [
  {
    icon: "🧠",
    title: "Focus improves",
    // Source: Loh & Kanai (2016), "How Has the Internet Reshaped Human Cognition?"
    body: "Reducing screen time has been shown to improve sustained attention and cognitive flexibility.",
  },
  {
    icon: "😴",
    title: "Sleep gets better",
    // Source: Hale & Guan (2015), "Screen time and sleep among school-aged children"
    body: "Studies suggest that less evening screen use can lead to faster sleep onset and better sleep quality.",
  },
  {
    icon: "😌",
    title: "Anxiety decreases",
    // Source: Hunt et al. (2018), "No More FOMO: Limiting Social Media Decreases Loneliness and Depression"
    body: "Research indicates that limiting social media use can reduce feelings of anxiety and loneliness.",
  },
];

export default function ScienceBenefitsScreen() {
  const router = useRouter();

  const handleNext = async () => {
    await advanceOnboardingStep("challenge_length");
    router.push("/(onboarding)/challenge-length");
  };

  return (
    <Screen>
      <OnboardingProgressBar currentStep="science_benefits" />
      <Text style={styles.title}>The science is clear</Text>
      <View style={styles.cards}>
        {BENEFITS.map((b) => (
          <View key={b.title} style={styles.card}>
            <Text style={styles.icon}>{b.icon}</Text>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{b.title}</Text>
              <Text style={styles.cardBody}>{b.body}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={styles.spacer} />
      <CTAButton label="Next" onPress={handleNext} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.3,
    marginBottom: spacing.xl,
  },
  cards: {
    gap: spacing.md,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.md,
  },
  icon: {
    fontSize: 28,
    marginRight: spacing.md,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  cardBody: {
    fontSize: 14,
    color: colors.muted,
    lineHeight: 20,
  },
  spacer: {
    flex: 1,
  },
});
