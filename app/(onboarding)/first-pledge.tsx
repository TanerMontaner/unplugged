/**
 * Screen 4 — First Pledge.
 * Show Day 1 pledge card. CTA: "Light Vela" (take my pledge).
 * Success animation + haptic on pledge.
 */
import { useState, useCallback } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import Screen from "../../src/ui/components/Screen";
import CTAButton from "../../src/ui/components/CTAButton";
import Vela from "../../src/ui/components/Vela";
import PledgeCard from "../../src/ui/components/PledgeCard";
import { advanceOnboardingStep } from "../../src/features/onboarding/state";
import { selectDailyPledge } from "../../src/features/pledge/pledgeEngine";
import { createInitialStreak, takePledge } from "../../src/features/pledge/streakMachine";
import { setItem, getItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import { getTodayLocalDateKey } from "../../src/utils/date";
import { nowISO } from "../../src/utils/time";
import type { StreakState, VelaState } from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

export default function FirstPledgeScreen() {
  const router = useRouter();
  const [pledgeTaken, setPledgeTaken] = useState(false);
  const [velaState, setVelaState] = useState<VelaState>("idle");

  const pledge = selectDailyPledge({ recentHistory: [] });

  const handleLightVela = useCallback(async () => {
    if (pledgeTaken) return;

    // Take the pledge in the streak machine
    const currentStreak = await getItem<StreakState>(
      STORAGE_KEYS.STREAK_STATE,
      createInitialStreak(),
    );
    const todayDate = getTodayLocalDateKey();
    const result = takePledge(currentStreak, {
      currentLocalDate: todayDate,
      currentISO: nowISO(),
    });

    if (result.resultCode === "ok") {
      await setItem(STORAGE_KEYS.STREAK_STATE, result.nextState);
    }

    // Haptic + visual feedback
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setVelaState("lit");
    setPledgeTaken(true);

    // Advance onboarding
    await advanceOnboardingStep("reminder_time");

    // Brief pause for animation, then navigate
    setTimeout(() => {
      router.push("/(onboarding)/reminder-time");
    }, 1500);
  }, [pledgeTaken, router, pledge]);

  return (
    <Screen centered>
      <View style={styles.content}>
        <Vela state={velaState} size={160} />

        <Text style={styles.title}>
          {pledgeTaken ? "Your flame is lit" : "Your first pledge"}
        </Text>

        <PledgeCard pledgeText={pledge.text} />

        {pledgeTaken && (
          <Text style={styles.success}>Day 1 begins now.</Text>
        )}
      </View>

      {!pledgeTaken && (
        <View style={styles.footer}>
          <CTAButton label="Light Vela" onPress={handleLightVela} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    marginTop: spacing.lg,
  },
  success: {
    fontSize: 17,
    color: colors.amber,
    fontWeight: "600",
    textAlign: "center",
  },
  footer: {
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
});
