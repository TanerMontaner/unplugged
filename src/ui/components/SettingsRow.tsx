/**
 * Settings row — tappable row with label, optional value, and chevron.
 */
import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type SettingsRowProps = {
  label: string;
  value?: string;
  onPress: () => void;
  destructive?: boolean;
};

export default function SettingsRow({
  label,
  value,
  onPress,
  destructive = false,
}: SettingsRowProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={[styles.label, destructive && styles.destructiveLabel]}>
        {label}
      </Text>
      <View style={styles.trailing}>
        {value !== undefined && <Text style={styles.value}>{value}</Text>}
        <Text style={styles.chevron}>›</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.md - 2,
    paddingHorizontal: spacing.md,
    minHeight: 48,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    fontSize: 15,
    color: colors.text,
    flex: 1,
  },
  destructiveLabel: {
    color: "#ef4444",
  },
  trailing: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  value: {
    fontSize: 15,
    color: colors.muted,
  },
  chevron: {
    fontSize: 18,
    color: colors.muted,
    fontWeight: "300",
  },
});
