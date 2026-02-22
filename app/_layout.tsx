import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { registerNotificationHandler } from "../src/core/notifications/handlers";
import { maybeFlushAnalyticsQueue } from "../src/core/analytics/flushScheduler";

export default function RootLayout() {
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const cleanup = registerNotificationHandler();

    // Flush analytics on app start (fire-and-forget, never blocks UI)
    maybeFlushAnalyticsQueue("app_start");

    // Flush analytics on foreground resume
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (appState.current.match(/inactive|background/) && nextState === "active") {
        maybeFlushAnalyticsQueue("foreground");
      }
      appState.current = nextState;
    });

    return () => {
      cleanup();
      subscription.remove();
    };
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#0f0f0f" },
        }}
      >
        <Stack.Screen name="(main)" />
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen
          name="modal/edit-why"
          options={{ presentation: "modal" }}
        />
      </Stack>
    </>
  );
}
