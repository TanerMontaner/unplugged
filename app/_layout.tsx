import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { registerNotificationHandler } from "../src/core/notifications/handlers";

export default function RootLayout() {
  useEffect(() => {
    const cleanup = registerNotificationHandler();
    return cleanup;
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#0f0f0f" },
        }}
      />
    </>
  );
}
