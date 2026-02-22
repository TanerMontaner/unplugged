/**
 * Base screen wrapper — consistent padding, safe area, dark background.
 */
import { View, StyleSheet } from "react-native";
import type { ReactNode } from "react";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type ScreenProps = {
  children: ReactNode;
  centered?: boolean;
};

export default function Screen({ children, centered = false }: ScreenProps) {
  return (
    <View style={[styles.screen, centered && styles.centered]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.xl,
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
  },
});
