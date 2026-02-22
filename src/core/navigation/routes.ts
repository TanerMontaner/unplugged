/**
 * Centralized route constants and builders.
 *
 * All navigation paths must be defined here — no ad hoc route strings in feature code.
 */
import type { NotificationPayloadType } from "../notifications/contracts";

/**
 * App route paths (Expo Router format).
 */
export const ROUTES = {
  HOME: "/" as const,
  CHECKIN: "/checkin" as const,
  PAYWALL: "/paywall" as const,
  WIDGETS_UNLOCK: "/paywall/widgets" as const,
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

/**
 * Map notification payload type to the target route.
 * Unknown types fall back to home.
 */
export function routeForNotificationType(
  type: NotificationPayloadType | string | undefined,
): AppRoute {
  switch (type) {
    case "morning_reminder":
      return ROUTES.HOME;
    case "evening_reminder":
      return ROUTES.CHECKIN;
    default:
      return ROUTES.HOME;
  }
}
