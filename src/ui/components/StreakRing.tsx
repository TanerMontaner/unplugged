/**
 * StreakRing — circular display of the current streak count.
 * Minimal ring with number centered inside.
 */
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../core/constants/colors";

type StreakRingProps = {
  count: number;
  size?: number;
};

export default function StreakRing({ count, size = 80 }: StreakRingProps) {
  const borderWidth = 3;
  const ringColor = count > 0 ? colors.accent : colors.muted;

  return (
    <View
      style={[
        styles.ring,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth,
          borderColor: ringColor,
        },
      ]}
      accessibilityLabel={`${count} day streak`}
      accessibilityRole="text"
    >
      <Text
        style={[
          styles.count,
          { fontSize: size * 0.3, color: ringColor },
        ]}
      >
        {count}
      </Text>
      <Text style={[styles.label, { color: colors.muted }]}>
        {count === 1 ? "day" : "days"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    alignItems: "center",
    justifyContent: "center",
  },
  count: {
    fontWeight: "700",
  },
  label: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: -2,
  },
});
