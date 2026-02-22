/**
 * Edit Why modal — update your "why" with live widget-safe preview.
 * Loads current state, shows form, saves on confirm.
 */
import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import { loadWhyState, updateWhyPrimary } from "../../src/features/why/whyState";
import {
  deriveWidgetSafeWhyShort,
  normalizeWhyText,
} from "../../src/features/why/whyFormatter";
import { WHY_SHORT_MAX_LENGTH } from "../../src/features/why/contracts";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

export default function EditWhyModal() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [originalText, setOriginalText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const state = await loadWhyState();
      if (state) {
        setText(state.primary);
        setOriginalText(state.primary);
      }
      setLoading(false);
    })();
  }, []);

  const normalized = normalizeWhyText(text);
  const shortPreview = deriveWidgetSafeWhyShort(text);
  const isValid = normalized.length > 0;
  const hasChanges = normalized !== originalText;
  const isTruncated = normalized.length > WHY_SHORT_MAX_LENGTH;

  const handleSave = async () => {
    if (!isValid || !hasChanges) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await updateWhyPrimary(text);
    router.back();
  };

  const handleCancel = () => {
    router.back();
  };

  if (loading) return null;

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Edit your why</Text>
          <Text style={styles.subtitle}>
            This is what keeps you going. Make it personal.
          </Text>

          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Why are you unplugging?"
            placeholderTextColor={colors.muted}
            maxLength={100}
            multiline
            numberOfLines={3}
            returnKeyType="done"
            accessibilityLabel="Your why text"
          />

          <Text style={styles.charCount}>
            {normalized.length}/100
          </Text>

          {/* Live widget-safe preview */}
          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>Widget preview</Text>
            <Text style={styles.previewText}>
              {shortPreview || "—"}
            </Text>
            {isTruncated && (
              <Text style={styles.previewNote}>
                Shortened to {WHY_SHORT_MAX_LENGTH} chars for widget
              </Text>
            )}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <CTAButton
            label="Save"
            onPress={handleSave}
            disabled={!isValid || !hasChanges}
          />
          <CTAButton
            label="Cancel"
            onPress={handleCancel}
            variant="secondary"
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    gap: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    lineHeight: 22,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.muted,
    borderRadius: 12,
    padding: spacing.md,
    color: colors.text,
    fontSize: 17,
    lineHeight: 24,
    minHeight: 80,
    textAlignVertical: "top",
  },
  charCount: {
    fontSize: 12,
    color: colors.muted,
    textAlign: "right",
  },
  previewCard: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.md,
    gap: spacing.xs,
  },
  previewLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  previewText: {
    fontSize: 15,
    color: colors.text,
    fontWeight: "500",
  },
  previewNote: {
    fontSize: 11,
    color: colors.muted,
    fontStyle: "italic",
  },
  footer: {
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
});
