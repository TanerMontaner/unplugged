/**
 * Screen 2 — Your Why (most important screen).
 * Quick choices + optional custom text.
 * Saves whyPrimary + whyShort to user profile.
 * CTA disabled until a valid why exists.
 */
import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import { advanceOnboardingStep } from "../../src/features/onboarding/state";
import { getWhyPreviewShort } from "../../src/features/onboarding/selectors";
import { getItem, setItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import type { UserProfileLocal } from "../../src/types";
import { WHY_SHORT_MAX_LENGTH } from "../../src/features/why/contracts";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

const WHY_CHOICES = [
  "Ace my exams",
  "Better sleep",
  "Be more present",
  "Focus at work",
  "Reduce anxiety",
] as const;

export default function WhyScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [customText, setCustomText] = useState("");

  const effectiveWhy = customText.trim() || selected;
  const isValid = !!effectiveWhy && effectiveWhy.length > 0;

  const handleContinue = async () => {
    if (!effectiveWhy) return;

    const whyShort = getWhyPreviewShort(effectiveWhy) ?? effectiveWhy.slice(0, WHY_SHORT_MAX_LENGTH);

    // Save why to user profile
    const profile = await getItem<Partial<UserProfileLocal>>(
      STORAGE_KEYS.USER_PROFILE,
      {},
    );
    await setItem(STORAGE_KEYS.USER_PROFILE, {
      ...profile,
      whyPrimary: effectiveWhy,
      whyShort,
    });

    await advanceOnboardingStep("name");
    router.push("/(onboarding)/name");
  };

  return (
    <Screen>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>What are you unplugging for?</Text>
        <Text style={styles.subtitle}>
          Pick one, or write your own. You can always change it later.
        </Text>

        <View style={styles.choices}>
          {WHY_CHOICES.map((choice) => (
            <Pressable
              key={choice}
              onPress={() => {
                setSelected(choice);
                setCustomText("");
              }}
              style={[
                styles.chip,
                selected === choice && !customText.trim() && styles.chipSelected,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: selected === choice && !customText.trim() }}
            >
              <Text
                style={[
                  styles.chipText,
                  selected === choice && !customText.trim() && styles.chipTextSelected,
                ]}
              >
                {choice}
              </Text>
            </Pressable>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Or write your own..."
          placeholderTextColor={colors.muted}
          value={customText}
          onChangeText={(text) => {
            setCustomText(text);
            if (text.trim()) setSelected(null);
          }}
          maxLength={100}
          returnKeyType="done"
          accessibilityLabel="Custom why text"
        />
      </ScrollView>

      <View style={styles.footer}>
        <CTAButton
          label="Continue"
          onPress={handleContinue}
          disabled={!isValid}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: spacing.xl,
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
  choices: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  chip: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.muted,
  },
  chipSelected: {
    borderColor: colors.accent,
    backgroundColor: "rgba(91, 181, 162, 0.12)",
  },
  chipText: {
    fontSize: 15,
    color: colors.text,
  },
  chipTextSelected: {
    color: colors.accent,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: colors.muted,
    borderRadius: 12,
    padding: spacing.md,
    color: colors.text,
    fontSize: 17,
    marginBottom: spacing.lg,
  },
  footer: {
    paddingBottom: spacing.lg,
  },
});
