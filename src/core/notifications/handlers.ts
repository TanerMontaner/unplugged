/**
 * Notification response handler.
 *
 * Parses notification tap payloads and resolves the target route.
 * No screen logic, no storage mutations, no business logic.
 * Wired into app root layout via registerNotificationHandler().
 */
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { routeForNotificationType } from "../navigation/routes";
import type { NotificationPayload } from "./contracts";
import type { AppRoute } from "../navigation/routes";

/**
 * Safely extract the notification payload type from a response.
 * Returns undefined if payload is missing or malformed.
 */
export function parseNotificationPayload(
  response: Notifications.NotificationResponse,
): string | undefined {
  try {
    const data = response?.notification?.request?.content
      ?.data as Partial<NotificationPayload> | undefined;
    return data?.type;
  } catch {
    return undefined;
  }
}

/**
 * Resolve the target route for a notification response.
 *
 * Analytics hook: notification_opened (caller should track with { type })
 */
export function resolveNotificationRoute(
  response: Notifications.NotificationResponse,
): AppRoute {
  const type = parseNotificationPayload(response);
  return routeForNotificationType(type);
}

/**
 * Handle a notification response by navigating to the resolved route.
 */
function handleNotificationResponse(
  response: Notifications.NotificationResponse,
): void {
  const route = resolveNotificationRoute(response);
  router.push(route);
}

/**
 * Subscription handle for cleanup.
 */
let responseSubscription: Notifications.Subscription | null = null;

/**
 * Register the notification response handler.
 * Call this once in the app root layout.
 * Returns a cleanup function for unmount.
 */
export function registerNotificationHandler(): () => void {
  // Notifications API is not available on web
  if (Platform.OS === "web") {
    return () => {};
  }

  // Avoid duplicate registrations
  if (responseSubscription) {
    responseSubscription.remove();
  }

  responseSubscription =
    Notifications.addNotificationResponseReceivedListener(
      handleNotificationResponse,
    );

  // Also check if the app was opened from a notification (cold start)
  Notifications.getLastNotificationResponseAsync().then((response) => {
    if (response) {
      handleNotificationResponse(response);
    }
  });

  return () => {
    if (responseSubscription) {
      responseSubscription.remove();
      responseSubscription = null;
    }
  };
}
