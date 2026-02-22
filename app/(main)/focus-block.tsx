/**
 * Focus Block screen — the intentional phone-free session.
 * Shows "why" before start. Timer + Vela guarding. Science-safe fact line.
 * Interruption: "I got distracted" → Resume/End. End summary on complete.
 * Timer recovery uses timestamps (not in-memory timer).
 */
import { useState, useCallback, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import Screen from "../../src/ui/components/Screen";
import Vela from "../../src/ui/components/Vela";
import FocusTimer from "../../src/ui/components/FocusTimer";
import CTAButton from "../../src/ui/components/CTAButton";
import { getItem } from "../../src/core/storage/storage";
import { STORAGE_KEYS } from "../../src/core/storage/keys";
import {
  FREE_FOCUS_PRESETS,
  PREMIUM_FOCUS_PRESETS,
} from "../../src/features/focus/focusModes";
import {
  createFocusSession,
  pauseFocusSession,
  resumeFocusSession,
  completeFocusSession,
  cancelFocusSession,
  recordFocusInterruption,
} from "../../src/features/focus/sessionEngine";
import { getRandomScienceFact } from "../../src/core/constants/scienceFacts";
import { REPLACEMENT_IDEAS } from "../../src/features/focus/replacementIdeas";
import type { FocusPreset } from "../../src/features/focus/contracts";
import type {
  FocusSession,
  UserProfileLocal,
  PremiumEntitlementSnapshot,
} from "../../src/types";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

type ScreenPhase = "setup" | "active" | "paused" | "interrupted" | "completed";

export default function FocusBlockScreen() {
  const router = useRouter();
  const [phase, setPhase] = useState<ScreenPhase>("setup");
  const [selectedPreset, setSelectedPreset] = useState<FocusPreset>(
    FREE_FOCUS_PRESETS.find((p) => p.isRecommended) ?? FREE_FOCUS_PRESETS[2],
  );
  const [session, setSession] = useState<FocusSession | null>(null);
  const [whyText, setWhyText] = useState<string | null>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [scienceFact] = useState(() => getRandomScienceFact());

  useEffect(() => {
    Promise.all([
      getItem<UserProfileLocal | null>(STORAGE_KEYS.USER_PROFILE, null),
      getItem<PremiumEntitlementSnapshot | null>(STORAGE_KEYS.PREMIUM_CACHE, null),
    ]).then(([profile, premiumCache]) => {
      setWhyText(profile?.whyPrimary ?? null);
      setIsPremium(premiumCache?.isPremiumUnlocked ?? false);
    });
  }, []);

  const handleStart = useCallback(() => {
    const result = createFocusSession(selectedPreset, {
      currentISO: new Date().toISOString(),
    });
    if (result.resultCode === "ok") {
      setSession(result.nextSession);
      setPhase("active");
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      // Analytics hook: focus_block_started
    }
  }, [selectedPreset]);

  const handlePause = useCallback(() => {
    if (!session) return;
    const result = pauseFocusSession(session, {
      currentISO: new Date().toISOString(),
    });
    if (result.resultCode === "ok") {
      setSession(result.nextSession);
      setPhase("paused");
    }
  }, [session]);

  const handleResume = useCallback(() => {
    if (!session) return;
    const result = resumeFocusSession(session, {
      currentISO: new Date().toISOString(),
    });
    if (result.resultCode === "ok") {
      setSession(result.nextSession);
      setPhase("active");
    }
  }, [session]);

  const handleComplete = useCallback(() => {
    if (!session) return;
    const result = completeFocusSession(session, {
      currentISO: new Date().toISOString(),
    });
    if (result.resultCode === "ok") {
      setSession(result.nextSession);
      setPhase("completed");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Analytics hook: focus_block_completed
    }
  }, [session]);

  const handleCancel = useCallback(() => {
    if (!session) return;
    const result = cancelFocusSession(session, {
      currentISO: new Date().toISOString(),
    });
    if (result.resultCode === "ok") {
      setSession(result.nextSession);
      setPhase("completed");
      // Analytics hook: focus_block_abandoned
    }
  }, [session]);

  const handleInterruption = useCallback(() => {
    if (!session) return;
    const result = recordFocusInterruption(session, {
      currentISO: new Date().toISOString(),
    });
    if (result.resultCode === "ok") {
      setSession(result.nextSession);
      setPhase("interrupted");
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      // Analytics hook: focus_block_interrupted
    }
  }, [session]);

  const handleResumeFromInterruption = useCallback(() => {
    setPhase("active");
  }, []);

  const handleTimerExpired = useCallback(() => {
    handleComplete();
  }, [handleComplete]);

  // --- Setup Phase ---
  if (phase === "setup") {
    return (
      <Screen>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Focus Block</Text>

          {whyText && (
            <View style={styles.whyCard}>
              <Text style={styles.whyLabel}>Your why</Text>
              <Text style={styles.whyText}>{whyText}</Text>
            </View>
          )}

          <Text style={styles.sectionLabel}>Choose duration</Text>
          <View style={styles.presetRow}>
            {FREE_FOCUS_PRESETS.map((preset) => (
              <Pressable
                key={preset.id}
                style={[
                  styles.presetChip,
                  selectedPreset.id === preset.id && styles.presetChipSelected,
                ]}
                onPress={() => setSelectedPreset(preset)}
                accessibilityRole="radio"
                accessibilityState={{ selected: selectedPreset.id === preset.id }}
                accessibilityLabel={`${preset.label} - ${preset.minutes} minutes`}
              >
                <Text
                  style={[
                    styles.presetLabel,
                    selectedPreset.id === preset.id && styles.presetLabelSelected,
                  ]}
                >
                  {preset.minutes} min
                </Text>
                {preset.isRecommended && (
                  <Text style={styles.recommendedTag}>Recommended</Text>
                )}
              </Pressable>
            ))}
          </View>

          {PREMIUM_FOCUS_PRESETS.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>Premium modes</Text>
              <View style={styles.presetRow}>
                {PREMIUM_FOCUS_PRESETS.map((preset) => (
                  <Pressable
                    key={preset.id}
                    style={[
                      styles.presetChip,
                      isPremium && selectedPreset.id === preset.id && styles.presetChipSelected,
                      !isPremium && styles.presetChipLocked,
                    ]}
                    onPress={() => {
                      if (isPremium) {
                        setSelectedPreset(preset);
                      } else {
                        // Analytics hook: premium_feature_tapped
                        // TODO: Navigate to paywall when I2.2 is implemented
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{
                      selected: isPremium && selectedPreset.id === preset.id,
                      disabled: !isPremium,
                    }}
                    accessibilityLabel={`${preset.label} - ${preset.minutes} minutes${!isPremium ? " - Premium" : ""}`}
                  >
                    <Text
                      style={[
                        styles.presetLabel,
                        isPremium && selectedPreset.id === preset.id && styles.presetLabelSelected,
                        !isPremium && styles.presetLabelLocked,
                      ]}
                    >
                      {preset.label}
                    </Text>
                    {!isPremium && (
                      <Text style={styles.lockTag}>Premium</Text>
                    )}
                  </Pressable>
                ))}
              </View>
            </>
          )}

          <Text style={styles.scienceFact}>{scienceFact}</Text>

          <View style={styles.replacementSection}>
            <Text style={styles.replacementTitle}>
              Instead of your phone, try:
            </Text>
            {REPLACEMENT_IDEAS.slice(0, 3).map((idea) => (
              <Text key={idea.id} style={styles.replacementItem}>
                {idea.label}
              </Text>
            ))}
          </View>
        </ScrollView>

        <View style={styles.ctaContainer}>
          <CTAButton label="Start Focus Block" onPress={handleStart} />
        </View>
      </Screen>
    );
  }

  // --- Active / Paused Phase ---
  if (phase === "active" || phase === "paused") {
    return (
      <Screen centered>
        <Vela state="steady" size={100} />

        <View style={styles.timerSection}>
          {session && (
            <FocusTimer session={session} onExpired={handleTimerExpired} />
          )}
        </View>

        <Text style={styles.guardingText}>Vela is guarding your focus</Text>

        <View style={styles.actionRow}>
          {phase === "active" ? (
            <>
              <CTAButton
                label="Pause"
                onPress={handlePause}
                variant="secondary"
              />
              <Pressable
                onPress={handleInterruption}
                style={styles.interruptionButton}
                accessibilityRole="button"
                accessibilityLabel="I got distracted"
              >
                <Text style={styles.interruptionText}>I got distracted</Text>
              </Pressable>
            </>
          ) : (
            <>
              <CTAButton label="Resume" onPress={handleResume} />
              <CTAButton
                label="End Session"
                onPress={handleCancel}
                variant="secondary"
              />
            </>
          )}
        </View>
      </Screen>
    );
  }

  // --- Interrupted Phase (Resume / End choice) ---
  if (phase === "interrupted") {
    return (
      <Screen centered>
        <Vela state="idle" size={100} />

        <Text style={styles.interruptedTitle}>It happens.</Text>
        <Text style={styles.interruptedBody}>
          Getting distracted is normal. What matters is coming back.
        </Text>

        <View style={styles.actionColumn}>
          <CTAButton label="Resume Focus" onPress={handleResumeFromInterruption} />
          <CTAButton
            label="End Session"
            onPress={handleComplete}
            variant="secondary"
          />
        </View>
      </Screen>
    );
  }

  // --- Completed Phase (End Summary) ---
  if (phase === "completed" && session) {
    const wasCompleted = session.status === "completed";
    const durationMinutes = session.endedAtISO
      ? Math.round(
          (new Date(session.endedAtISO).getTime() -
            new Date(session.startedAtISO).getTime()) /
            60_000,
        )
      : 0;

    return (
      <Screen centered>
        <Vela state={wasCompleted ? "steady" : "idle"} size={100} />

        <Text style={styles.completedTitle}>
          {wasCompleted ? "Well done!" : "Session ended"}
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Duration</Text>
            <Text style={styles.summaryValue}>{durationMinutes} min</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Interruptions</Text>
            <Text style={styles.summaryValue}>
              {session.interruptionsCount}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Status</Text>
            <Text style={styles.summaryValue}>
              {wasCompleted ? "Completed" : "Ended early"}
            </Text>
          </View>
        </View>

        {wasCompleted && (
          <Text style={styles.encouragingCopy}>
            Every focus block strengthens your ability to be present.
          </Text>
        )}

        <View style={styles.ctaContainer}>
          <CTAButton
            label="Done"
            onPress={() => router.back()}
          />
        </View>
      </Screen>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
  },
  whyCard: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.md,
  },
  whyLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  whyText: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 22,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
    marginTop: spacing.sm,
  },
  presetRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  presetChip: {
    flex: 1,
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 12,
    padding: spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  presetChipSelected: {
    borderColor: colors.accent,
    backgroundColor: "rgba(91, 181, 162, 0.08)",
  },
  presetLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.muted,
  },
  presetLabelSelected: {
    color: colors.accent,
  },
  recommendedTag: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.accent,
    marginTop: spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  presetChipLocked: {
    opacity: 0.5,
    borderColor: "rgba(245, 242, 237, 0.1)",
  },
  presetLabelLocked: {
    color: colors.muted,
  },
  lockTag: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.amber,
    marginTop: spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  scienceFact: {
    fontSize: 13,
    color: colors.muted,
    fontStyle: "italic",
    lineHeight: 18,
    textAlign: "center",
    marginTop: spacing.md,
  },
  replacementSection: {
    backgroundColor: "rgba(245, 242, 237, 0.04)",
    borderRadius: 14,
    padding: spacing.md,
    gap: spacing.xs,
  },
  replacementTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
    marginBottom: spacing.xs,
  },
  replacementItem: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  ctaContainer: {
    paddingTop: spacing.sm,
  },
  timerSection: {
    paddingVertical: spacing.xl,
  },
  guardingText: {
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  actionRow: {
    gap: spacing.md,
    width: "100%",
    paddingHorizontal: spacing.lg,
  },
  interruptionButton: {
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  interruptionText: {
    fontSize: 14,
    color: colors.muted,
    textDecorationLine: "underline",
  },
  interruptedTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.lg,
    textAlign: "center",
  },
  interruptedBody: {
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 22,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  actionColumn: {
    gap: spacing.md,
    width: "100%",
    paddingHorizontal: spacing.lg,
  },
  completedTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.lg,
    textAlign: "center",
  },
  summaryCard: {
    backgroundColor: "rgba(245, 242, 237, 0.06)",
    borderRadius: 14,
    padding: spacing.md,
    width: "100%",
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.muted,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  encouragingCopy: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 20,
    marginTop: spacing.md,
    fontStyle: "italic",
  },
});
