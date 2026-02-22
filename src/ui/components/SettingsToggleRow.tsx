/**
 * Settings toggle row — row with label and switch.
 */
import { View, Text, Switch, StyleSheet } from "react-native";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type SettingsToggleRowProps = {
  label: string;
  description?: string;
  value: boolean;
  onToggle: (value: boolean) => void;
};

export default function SettingsToggleRow({
  label,
  description,
  value,
  onToggle,
}: SettingsToggleRowProps) {
  return (
    <View style={styles.row} accessibilityRole="switch" accessibilityState={{ checked: value }}>
      <View style={styles.textContainer}>
        <Text style={styles.label}>{label}</Text>
        {description && <Text style={styles.description}>{description}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: "#3e3e3e", true: colors.accent }}
        thumbColor={colors.text}
      />
    </View>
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
  textContainer: {
    flex: 1,
    marginRight: spacing.md,
  },
  label: {
    fontSize: 15,
    color: colors.text,
  },
  description: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
});
