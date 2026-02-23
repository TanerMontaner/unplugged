import { Pressable, Text, StyleSheet } from "react-native";
import * as Haptics from "expo-haptics";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export default function SurveyCard({ label, selected, onPress }: Props) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={[styles.card, selected && styles.selected]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "transparent",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  selected: {
    borderColor: colors.accent,
    backgroundColor: "rgba(91, 181, 162, 0.1)",
  },
  label: {
    fontSize: 17,
    color: colors.text,
    fontWeight: "500",
  },
  selectedLabel: {
    color: colors.accent,
  },
});
