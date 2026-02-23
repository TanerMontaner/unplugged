/**
 * Screen 7 — Name (optional).
 * Local-only, trust copy: "Stored on this device."
 */
import { useState } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import OnboardingProgressBar from "../../src/ui/components/OnboardingProgressBar";
import { advanceOnboardingStep } from "../../src/features/onboarding/state";
import { getItem, setItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import { trackEvent } from "../../src/core/analytics/tracker";
import type { UserProfileLocal } from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

export default function NameScreen() {
  const router = useRouter();
  const [name, setName] = useState("");

  const handleContinue = async () => {
    const trimmed = name.trim();

    if (trimmed) {
      const profile = await getItem<Partial<UserProfileLocal>>(
        STORAGE_KEYS.USER_PROFILE,
        {},
      );
      await setItem(STORAGE_KEYS.USER_PROFILE, {
        ...profile,
        firstName: trimmed,
      });
    }

    await advanceOnboardingStep("personal_plan");
    trackEvent("onboarding_name_set", { provided: !!trimmed });
    router.push("/(onboarding)/personal-plan");
  };

  return (
    <Screen>
      <OnboardingProgressBar currentStep="name" />
      <View style={styles.content}>
        <Text style={styles.title}>What should Vela{"\n"}call you?</Text>
        <Text style={styles.subtitle}>
          Optional. Stored on this device only.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Your name"
          placeholderTextColor={colors.muted}
          value={name}
          onChangeText={setName}
          maxLength={30}
          autoCapitalize="words"
          returnKeyType="done"
          accessibilityLabel="Your name"
        />
      </View>

      <View style={styles.footer}>
        <CTAButton
          label={name.trim() ? "Continue" : "Skip"}
          onPress={handleContinue}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: spacing.xxxl,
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
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.muted,
    borderRadius: 12,
    padding: spacing.md,
    color: colors.text,
    fontSize: 17,
  },
  footer: {
    paddingBottom: spacing.lg,
  },
});
