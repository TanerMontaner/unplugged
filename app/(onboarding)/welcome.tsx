/**
 * Screen 1 — Welcome.
 * Vela appears with gentle pulse. Single CTA to start.
 */
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import Vela from "../../src/ui/components/Vela";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <Screen centered>
      <View style={styles.content}>
        <Vela state="idle" size={140} />
        <Text style={styles.title}>Welcome to Unplugged</Text>
        <Text style={styles.subtitle}>
          Your daily practice of choosing presence.
        </Text>
      </View>
      <View style={styles.footer}>
        <CTAButton label="Get Started" onPress={() => router.push("/(onboarding)/why")} />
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
