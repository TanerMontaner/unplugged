/**
 * RevenueCat client wrapper.
 * Initializes RevenueCat with platform-specific API keys.
 */
import Purchases from "react-native-purchases";
import { Platform } from "react-native";

const API_KEY_IOS = ""; // Set in environment/config before launch
const API_KEY_ANDROID = "";

export async function initializeRevenueCat(): Promise<void> {
  if (Platform.OS === "web") return;
  const apiKey = Platform.OS === "ios" ? API_KEY_IOS : API_KEY_ANDROID;
  if (!apiKey) return; // Skip in development
  await Purchases.configure({ apiKey });
}
