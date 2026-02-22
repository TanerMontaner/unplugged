/**
 * Settings section — groups related settings rows with a header label.
 */
import { View, Text, StyleSheet } from "react-native";
import type { ReactNode } from "react";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type SettingsSectionProps = {
  title: string;
  children: ReactNode;
};

export default function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.xs,
  },
  title: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    paddingHorizontal: spacing.xs,
  },
  content: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    overflow: "hidden",
  },
});
