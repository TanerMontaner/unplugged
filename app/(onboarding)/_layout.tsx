import { Stack } from "expo-router";
import { colors } from "../../src/core/constants/colors";

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        gestureEnabled: false,
        animation: "slide_from_right",
      }}
    />
  );
}
