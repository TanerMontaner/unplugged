/**
 * FocusTimer — countdown display for focus blocks.
 * Uses timestamp-based calculation for background recovery.
 * No setInterval for time tracking — recomputes from ISO timestamps.
 */
import { useEffect, useState, useRef } from "react";
import { View, Text, StyleSheet } from "react-native";
import type { FocusSession } from "../../types";
import { getFocusSessionStatus } from "../../features/focus/sessionEngine";
import { colors } from "../../core/constants/colors";
import { spacing } from "../../core/constants/spacing";

type FocusTimerProps = {
  session: FocusSession;
  onExpired?: () => void;
};

function formatTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, "0")}`;
  }
  return `${mins}:00`;
}

export default function FocusTimer({ session, onExpired }: FocusTimerProps) {
  const [displayMinutes, setDisplayMinutes] = useState(() => {
    const status = getFocusSessionStatus(session, {
      currentISO: new Date().toISOString(),
    });
    return status.remainingMinutes;
  });
  const expiredRef = useRef(false);

  useEffect(() => {
    if (session.status !== "active") return;

    // Tick every second, recomputing from timestamps each time
    const tick = () => {
      const status = getFocusSessionStatus(session, {
        currentISO: new Date().toISOString(),
      });
      setDisplayMinutes(status.remainingMinutes);

      if (status.isExpired && !expiredRef.current) {
        expiredRef.current = true;
        onExpired?.();
      }
    };

    tick(); // immediate
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [session, onExpired]);

  // When paused or terminal, show static remaining
  useEffect(() => {
    if (session.status === "paused" || session.status === "completed" || session.status === "cancelled") {
      const status = getFocusSessionStatus(session, {
        currentISO: new Date().toISOString(),
      });
      setDisplayMinutes(status.remainingMinutes);
    }
  }, [session]);

  const progress = session.targetMinutes > 0
    ? Math.min(1, (session.targetMinutes - displayMinutes) / session.targetMinutes)
    : 0;

  return (
    <View style={styles.container} accessibilityRole="timer">
      <Text style={styles.time} accessibilityLabel={`${displayMinutes} minutes remaining`}>
        {formatTime(displayMinutes)}
      </Text>
      <View style={styles.progressBarBg}>
        <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
      </View>
      <Text style={styles.label}>
        {session.status === "paused" ? "Paused" : "remaining"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: spacing.sm,
  },
  time: {
    fontSize: 56,
    fontWeight: "200",
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  progressBarBg: {
    width: "80%",
    height: 4,
    backgroundColor: "rgba(245, 242, 237, 0.1)",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressBarFill: {
    height: 4,
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
  label: {
    fontSize: 14,
    color: colors.muted,
    fontWeight: "500",
  },
});
