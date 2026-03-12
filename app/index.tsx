/**
 * App entry — routes to onboarding or main based on state.
 */
import { useEffect, useState } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { getOnboardingProgress, resetOnboardingState } from "../src/features/onboarding/state"; // TODO: remove resetOnboardingState after testing
import { isOnboardingComplete } from "../src/features/onboarding/selectors";
import { colors } from "../src/core/constants/colors";

export default function IndexScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      await resetOnboardingState(); // TODO: remove after testing
      const progress = await getOnboardingProgress();
      if (isOnboardingComplete(progress)) {
        router.replace("/(main)/home");
      } else {
        router.replace("/(onboarding)/welcome");
      }
      setLoading(false);
    })();
  }, [router]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
});
