/**
 * WhyEditorCard — compact card showing current why/vision.
 * Tap opens the edit-why modal. No networking.
 */
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type WhyEditorCardProps = {
  whyPrimary: string;
  whyShort?: string;
};

export default function WhyEditorCard({ whyPrimary, whyShort }: WhyEditorCardProps) {
  const router = useRouter();

  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push("/modal/edit-why")}
      accessibilityRole="button"
      accessibilityLabel="Edit your why"
    >
      <View style={styles.header}>
        <Text style={styles.label}>Your why</Text>
        <Text style={styles.editHint}>Edit</Text>
      </View>
      <Text style={styles.primary} numberOfLines={2}>
        {whyPrimary}
      </Text>
      {whyShort && whyShort !== whyPrimary && (
        <Text style={styles.shortPreview}>
          Widget: {whyShort}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.md,
    gap: spacing.xs,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.muted,
  },
  editHint: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.accent,
  },
  primary: {
    fontSize: 17,
    fontWeight: "500",
    color: colors.text,
    lineHeight: 24,
  },
  shortPreview: {
    fontSize: 12,
    color: colors.muted,
    fontStyle: "italic",
  },
});
