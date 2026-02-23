/**
 * Screen 1 — Welcome.
 * Vela appears with bounce-in animation. Single CTA to start.
 */
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import Vela from "../../src/ui/components/Vela";
import OnboardingProgressBar from "../../src/ui/components/OnboardingProgressBar";
import { trackEvent } from "../../src/core/analytics/tracker";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

export default function WelcomeScreen() {
  const router = useRouter();

  const handleGetStarted = () => {
    trackEvent("onboarding_started", { version: 2 });
    router.push("/(onboarding)/detox-targets");
  };

  return (
    <Screen>
      <OnboardingProgressBar currentStep="welcome" />
      <View style={styles.content}>
        <Vela state="bounce-in" size={140} />
        <Text style={styles.title}>Ready to take back{"\n"}your attention?</Text>
        <Text style={styles.subtitle}>
          Thousands of people have already started.{"\n"}You're next.
        </Text>
      </View>
      <View style={styles.footer}>
        <CTAButton label="Let's go" onPress={handleGetStarted} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    letterSpacing: -0.3,
    marginTop: spacing.xl,
  },
  subtitle: {
    fontSize: 17,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 24,
  },
  footer: {
    paddingBottom: spacing.lg,
  },
});
