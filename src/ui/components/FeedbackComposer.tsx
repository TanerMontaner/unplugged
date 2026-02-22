/**
 * FeedbackComposer — inline feedback form with category and message.
 * Validates non-empty message. Shows success/error state.
 */
import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import * as Haptics from "expo-haptics";
import CTAButton from "./CTAButton";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

const CATEGORIES = [
  { key: "bug", label: "Bug" },
  { key: "feature", label: "Feature" },
  { key: "general", label: "General" },
] as const;

type FeedbackComposerProps = {
  onSubmit: (category: string, message: string) => Promise<{ success: boolean; error?: string }>;
};

export default function FeedbackComposer({ onSubmit }: FeedbackComposerProps) {
  const [category, setCategory] = useState<string>("general");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorText, setErrorText] = useState("");

  const canSubmit = message.trim().length > 0 && status !== "sending";

  const handleSubmit = async () => {
    if (!canSubmit) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStatus("sending");
    setErrorText("");

    const result = await onSubmit(category, message.trim());
    if (result.success) {
      setStatus("success");
      setMessage("");
    } else {
      setStatus("error");
      setErrorText(result.error ?? "Something went wrong");
    }
  };

  if (status === "success") {
    return (
      <View style={styles.container}>
        <Text style={styles.successText}>Thanks for your feedback!</Text>
        <Pressable
          onPress={() => setStatus("idle")}
          accessibilityRole="button"
        >
          <Text style={styles.sendMore}>Send another</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.categories}>
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat.key}
            style={[styles.catChip, category === cat.key && styles.catChipActive]}
            onPress={() => setCategory(cat.key)}
            accessibilityRole="radio"
            accessibilityState={{ selected: category === cat.key }}
          >
            <Text
              style={[
                styles.catLabel,
                category === cat.key && styles.catLabelActive,
              ]}
            >
              {cat.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        style={styles.input}
        value={message}
        onChangeText={setMessage}
        placeholder="What's on your mind?"
        placeholderTextColor={colors.muted}
        maxLength={500}
        multiline
        numberOfLines={3}
        accessibilityLabel="Feedback message"
      />

      {status === "error" && (
        <Text style={styles.errorText}>{errorText}</Text>
      )}

      <CTAButton
        label={status === "sending" ? "Sending..." : "Send Feedback"}
        onPress={handleSubmit}
        disabled={!canSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  categories: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  catChip: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: 16,
    backgroundColor: "rgba(245, 242, 237, 0.06)",
  },
  catChipActive: {
    backgroundColor: colors.accent,
  },
  catLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
  },
  catLabelActive: {
    color: colors.background,
  },
  input: {
    borderWidth: 1,
    borderColor: "rgba(245, 242, 237, 0.12)",
    borderRadius: 12,
    padding: spacing.md,
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    minHeight: 72,
    textAlignVertical: "top",
  },
  successText: {
    fontSize: 15,
    color: colors.accent,
    fontWeight: "600",
    textAlign: "center",
    paddingVertical: spacing.md,
  },
  sendMore: {
    fontSize: 13,
    color: colors.muted,
    textAlign: "center",
  },
  errorText: {
    fontSize: 13,
    color: "#ef4444",
  },
});
