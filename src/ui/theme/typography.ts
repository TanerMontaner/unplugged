/**
 * Typography scale.
 * System font (San Francisco on iOS) — no custom fonts needed.
 */
import { StyleSheet } from "react-native";
import { colors } from "../../core/constants/colors";

export const typography = StyleSheet.create({
  /** Large screen titles */
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.3,
  },
  /** Section headings */
  heading: {
    fontSize: 22,
    fontWeight: "600",
    color: colors.text,
  },
  /** Body text */
  body: {
    fontSize: 17,
    fontWeight: "400",
    color: colors.text,
    lineHeight: 24,
  },
  /** Supporting/secondary text */
  caption: {
    fontSize: 15,
    fontWeight: "400",
    color: colors.muted,
    lineHeight: 20,
  },
  /** Small labels */
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.muted,
  },
});
