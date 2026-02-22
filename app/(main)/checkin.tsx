/**
 * Evening Check-in screen — the 10-second completion path.
 * Two primary buttons: "Yes, I kept it" / "Not really"
 * Optional trigger chips on "Not really" path. No shame copy.
 * UI only — action wiring happens in D2.2.
 */
import { useState, useCallback } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Screen from "../../src/ui/components/Screen";
import Vela from "../../src/ui/components/Vela";
import CTAButton from "../../src/ui/components/CTAButton";
import type { VelaState, TriggerCategory } from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

type CheckinPhase = "question" | "reflection" | "done";

const TRIGGER_CHIPS: { id: TriggerCategory; label: string }[] = [
  { id: "social_media", label: "Social media" },
  { id: "videos", label: "Short videos" },
  { id: "messaging", label: "Messaging" },
  { id: "news", label: "News" },
  { id: "boredom", label: "Boredom" },
  { id: "stress", label: "Stress" },
  { id: "habit", label: "Habit" },
  { id: "other", label: "Other" },
];

export type CheckinResult = {
  answer: "yes" | "no";
  triggers: TriggerCategory[];
  targetDateKey?: string;
};

type CheckinScreenProps = {
  onSubmit?: (result: CheckinResult) => void;
};

export default function CheckinScreen() {
  const params = useLocalSearchParams<{ targetDateKey?: string }>();
  const [phase, setPhase] = useState<CheckinPhase>("question");
  const [selectedTriggers, setSelectedTriggers] = useState<TriggerCategory[]>(
    [],
  );
  const [velaState, setVelaState] = useState<VelaState>("lit");

  const handleYes = useCallback(() => {
    setVelaState("steady");
    setPhase("done");
    // TODO: Wire to checkinActions in D2.2
  }, []);

  const handleNotReally = useCallback(() => {
    setPhase("reflection");
  }, []);

  const toggleTrigger = useCallback((trigger: TriggerCategory) => {
    setSelectedTriggers((prev) =>
      prev.includes(trigger)
        ? prev.filter((t) => t !== trigger)
        : [...prev, trigger],
    );
  }, []);

  const handleSkipReflection = useCallback(() => {
    setVelaState("dim");
    setPhase("done");
    // TODO: Wire to checkinActions in D2.2
  }, []);

  const handleSubmitReflection = useCallback(() => {
    setVelaState("dim");
    setPhase("done");
    // TODO: Wire to checkinActions in D2.2
  }, []);

  if (phase === "done") {
    return (
      <Screen centered>
        <Vela state={velaState} size={140} />
        <Text style={styles.doneTitle}>
          {velaState === "steady"
            ? "Another day honored."
            : "Tomorrow is a fresh start."}
        </Text>
        <Text style={styles.doneSubtitle}>
          {velaState === "steady"
            ? "Your consistency builds something real."
            : "What matters is you showed up to reflect."}
        </Text>
      </Screen>
    );
  }

  if (phase === "reflection") {
    return (
      <Screen>
        <View style={styles.content}>
          <Vela state="lit" size={100} />
          <Text style={styles.title}>What pulled you away?</Text>
          <Text style={styles.subtitle}>
            This helps you notice patterns. No judgment.
          </Text>

          <View style={styles.chipGrid}>
            {TRIGGER_CHIPS.map((chip) => (
              <Pressable
                key={chip.id}
                onPress={() => toggleTrigger(chip.id)}
                style={[
                  styles.chip,
                  selectedTriggers.includes(chip.id) && styles.chipSelected,
                ]}
                accessibilityRole="checkbox"
                accessibilityState={{
                  checked: selectedTriggers.includes(chip.id),
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedTriggers.includes(chip.id) &&
                      styles.chipTextSelected,
                  ]}
                >
                  {chip.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          <CTAButton
            label={
              selectedTriggers.length > 0
                ? "Continue"
                : "Skip"
            }
            onPress={
              selectedTriggers.length > 0
                ? handleSubmitReflection
                : handleSkipReflection
            }
          />
        </View>
      </Screen>
    );
  }

  // phase === "question"
  return (
    <Screen>
      <View style={styles.content}>
        <Vela state={velaState} size={140} />
        <Text style={styles.title}>How did today's promise go?</Text>
      </View>

      <View style={styles.footer}>
        <CTAButton label="Yes, I kept it" onPress={handleYes} />
        <View style={styles.buttonGap} />
        <CTAButton
          label="Not really"
          onPress={handleNotReally}
          variant="secondary"
        />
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
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 22,
  },
  footer: {
    paddingBottom: spacing.lg,
  },
  buttonGap: {
    height: spacing.sm,
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.muted,
    backgroundColor: "transparent",
  },
  chipSelected: {
    borderColor: colors.accent,
    backgroundColor: "rgba(91, 181, 162, 0.15)",
  },
  chipText: {
    fontSize: 14,
    color: colors.muted,
    fontWeight: "500",
  },
  chipTextSelected: {
    color: colors.accent,
  },
  doneTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    marginTop: spacing.lg,
  },
  doneSubtitle: {
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
    marginTop: spacing.sm,
    lineHeight: 22,
  },
});
