import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { colors } from "../../src/core/constants/colors";

export default function OnboardingLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          gestureEnabled: false,
          animation: "slide_from_right",
        }}
      >
        <Stack.Screen name="welcome" />
        <Stack.Screen name="detox-targets" />
        <Stack.Screen name="time-lost" />
        <Stack.Screen name="life-impact" />
        <Stack.Screen name="prior-attempts" />
        <Stack.Screen name="why" />
        <Stack.Screen name="name" />
        <Stack.Screen name="personal-plan" />
        <Stack.Screen name="science-benefits" />
        <Stack.Screen name="challenge-length" />
        <Stack.Screen name="commitment" />
        <Stack.Screen name="paywall" />
        <Stack.Screen name="dismiss-recovery" />
        <Stack.Screen name="first-pledge" />
        <Stack.Screen name="reminder-time" />
        <Stack.Screen name="complete" />
      </Stack>
    </GestureHandlerRootView>
  );
}
