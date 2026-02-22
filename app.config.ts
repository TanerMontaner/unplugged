import { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Unplugged",
  slug: "unplugged",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  scheme: "unplugged",
  userInterfaceStyle: "dark",
  newArchEnabled: true,
  splash: {
    backgroundColor: "#0f0f0f",
  },
  ios: {
    supportsTablet: false,
    bundleIdentifier: "com.unplugged.app",
  },
  plugins: [
    "expo-router",
    "expo-localization",
    "expo-secure-store",
  ],
};

export default config;
