/**
 * Settings screen — profile, reminders, privacy, premium, support, legal.
 * Calls action layer, never services directly.
 */
import { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, Alert, Linking } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import Screen from "../../src/ui/components/Screen";
import SettingsSection from "../../src/ui/components/SettingsSection";
import SettingsRow from "../../src/ui/components/SettingsRow";
import SettingsToggleRow from "../../src/ui/components/SettingsToggleRow";
import FeedbackComposer from "../../src/ui/components/FeedbackComposer";
import {
  getSettingsViewModel,
  updateReminderTimes,
  toggleAnalyticsConsent,
  submitFeedbackFromSettings,
  deleteLocalAppData,
  type SettingsViewModel,
} from "../../src/features/settings/actions";
import { colors } from "../../src/core/constants/colors";
import { spacing } from "../../src/core/constants/spacing";

export default function SettingsScreen() {
  const router = useRouter();
  const [vm, setVm] = useState<SettingsViewModel | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const viewModel = await getSettingsViewModel();
      setVm(viewModel);
    } catch {
      // Fail gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  if (loading || !vm) return null;

  const handleAnalyticsToggle = async (enabled: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await toggleAnalyticsConsent(enabled);
    setVm((prev) => (prev ? { ...prev, analyticsOptIn: enabled } : prev));
  };

  const handleDeleteData = () => {
    Alert.alert(
      "Delete all local data?",
      "This will erase your streak, check-ins, and settings. Anonymous analytics previously sent cannot be recalled. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteLocalAppData();
            router.replace("/(onboarding)/welcome");
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Settings</Text>

        {/* Profile & Why */}
        <SettingsSection title="Profile">
          <SettingsRow
            label="Name"
            value={vm.firstName || "Not set"}
            onPress={() => {
              // TODO: inline edit or modal
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          />
          <View style={styles.separator} />
          <SettingsRow
            label="Your why"
            value={vm.whyPrimary ? "Edit" : "Not set"}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/modal/edit-why");
            }}
          />
        </SettingsSection>

        {/* Reminders */}
        <SettingsSection title="Reminders">
          <SettingsRow
            label="Morning reminder"
            value={vm.morningReminderTime}
            onPress={() => {
              // TODO: Time picker
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          />
          <View style={styles.separator} />
          <SettingsRow
            label="Evening check-in"
            value={vm.eveningReminderTime}
            onPress={() => {
              // TODO: Time picker
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          />
          <View style={styles.separator} />
          <SettingsRow
            label="Notification status"
            value={vm.notificationPermission}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          />
        </SettingsSection>

        {/* Privacy */}
        <SettingsSection title="Privacy">
          <SettingsToggleRow
            label="Share anonymous analytics"
            description="Helps us improve Unplugged. No personal data is ever collected."
            value={vm.analyticsOptIn}
            onToggle={handleAnalyticsToggle}
          />
          <View style={styles.separator} />
          <SettingsRow
            label="Delete all local data"
            onPress={handleDeleteData}
            destructive
          />
        </SettingsSection>

        {/* Support / Feedback */}
        <SettingsSection title="Support">
          <FeedbackComposer onSubmit={submitFeedbackFromSettings} />
        </SettingsSection>

        {/* Premium */}
        <SettingsSection title="Premium">
          <SettingsRow
            label="Restore purchases"
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              // TODO: Wire to RevenueCat restore when I2.x is implemented
              Alert.alert(
                "Restore Purchases",
                "Purchase restoration will be available in a future update.",
              );
            }}
          />
        </SettingsSection>

        {/* Legal */}
        <SettingsSection title="Legal">
          <SettingsRow
            label="Privacy Policy"
            onPress={() => {
              Linking.openURL("https://unplugged.app/privacy");
            }}
          />
          <View style={styles.separator} />
          <SettingsRow
            label="Terms of Service"
            onPress={() => {
              Linking.openURL("https://unplugged.app/terms");
            }}
          />
        </SettingsSection>

        {/* App */}
        <SettingsSection title="App">
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Version</Text>
            <Text style={styles.infoValue}>{vm.appVersion}</Text>
          </View>
        </SettingsSection>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(245, 242, 237, 0.08)",
    marginHorizontal: spacing.md,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.md - 2,
    paddingHorizontal: spacing.md,
    minHeight: 48,
  },
  infoLabel: {
    fontSize: 15,
    color: colors.text,
  },
  infoValue: {
    fontSize: 15,
    color: colors.muted,
  },
});
