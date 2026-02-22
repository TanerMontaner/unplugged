/**
 * InsightChartBars — simple horizontal bar chart using RN Views.
 * No heavy chart library needed.
 */
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type BarItem = {
  label: string;
  value: number; // 0-100
};

type InsightChartBarsProps = {
  items: BarItem[];
  maxValue?: number;
};

export default function InsightChartBars({
  items,
  maxValue = 100,
}: InsightChartBarsProps) {
  return (
    <View style={styles.container}>
      {items.map((item) => {
        const width = maxValue > 0 ? Math.min(100, (item.value / maxValue) * 100) : 0;
        return (
          <View key={item.label} style={styles.row}>
            <Text style={styles.label}>{item.label}</Text>
            <View style={styles.barBg}>
              <View style={[styles.barFill, { width: `${width}%` }]} />
            </View>
            <Text style={styles.valueText}>{item.value}%</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  label: {
    fontSize: 12,
    color: colors.muted,
    width: 36,
  },
  barBg: {
    flex: 1,
    height: 8,
    backgroundColor: "rgba(245, 242, 237, 0.08)",
    borderRadius: 4,
    overflow: "hidden",
  },
  barFill: {
    height: 8,
    backgroundColor: colors.accent,
    borderRadius: 4,
  },
  valueText: {
    fontSize: 12,
    color: colors.text,
    fontWeight: "600",
    width: 36,
    textAlign: "right",
  },
});
