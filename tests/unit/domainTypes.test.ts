import type {
  StreakState,
  UserProfileLocal,
  DailyCheckinRecord,
  FocusSession,
  OnboardingProgress,
  PremiumEntitlementSnapshot,
  WidgetPayloadV1,
} from "../../src/types";

describe("domain types compile correctly", () => {
  it("should compile StreakState with all required fields", () => {
    const state: StreakState = {
      streakCount: 0,
      bestStreak: 0,
      todayStatus: "unpledged",
      freezeTokensRemaining: 0,
      version: 1,
    };
    expect(state.streakCount).toBe(0);
    expect(state.bestStreak).toBe(0);
    expect(state.todayStatus).toBe("unpledged");
  });

  it("should compile StreakState with optional fields", () => {
    const state: StreakState = {
      streakCount: 7,
      bestStreak: 14,
      lastPledgeLocalDate: "2026-02-22",
      lastCheckinLocalDate: "2026-02-22",
      todayStatus: "checked_yes",
      freezeTokensRemaining: 3,
      pendingRetroCheckinForDate: "2026-02-21",
      graceWindowEndsAtISO: "2026-02-22T23:00:00.000Z",
      version: 1,
    };
    expect(state.streakCount).toBe(7);
  });

  it("should compile UserProfileLocal", () => {
    const profile: UserProfileLocal = {
      anonymousId: "abc-123",
      timezone: "America/New_York",
      analyticsOptIn: true,
      createdAt: "2026-02-22T00:00:00.000Z",
      onboardingCompleted: false,
    };
    expect(profile.anonymousId).toBe("abc-123");
  });

  it("should compile DailyCheckinRecord", () => {
    const record: DailyCheckinRecord = {
      localDateKey: "2026-02-22",
      pledgeText: "I choose presence today",
      checkinStatus: "checked_yes",
    };
    expect(record.localDateKey).toBe("2026-02-22");
  });

  it("should compile FocusSession", () => {
    const session: FocusSession = {
      id: "fs-1",
      modeId: "focus_90",
      startedAtISO: "2026-02-22T10:00:00.000Z",
      status: "active",
      interruptionsCount: 0,
      targetKind: "time",
      targetMinutes: 90,
    };
    expect(session.status).toBe("active");
  });

  it("should compile OnboardingProgress", () => {
    const progress: OnboardingProgress = {
      currentStep: "welcome",
      completed: false,
      whySet: false,
      firstPledgeTaken: false,
      reminderTimeSet: false,
      detoxTargetsSet: false,
      commitmentMade: false,
      paywallSeen: false,
      paywallResult: null,
    };
    expect(progress.completed).toBe(false);
  });

  it("should compile PremiumEntitlementSnapshot", () => {
    const snapshot: PremiumEntitlementSnapshot = {
      status: "free",
      isPremiumUnlocked: false,
      source: "default",
      updatedAtISO: "2026-02-22T00:00:00.000Z",
    };
    expect(snapshot.isPremiumUnlocked).toBe(false);
  });

  it("should compile WidgetPayloadV1", () => {
    const payload: WidgetPayloadV1 = {
      version: 1,
      updatedAtISO: "2026-02-22T00:00:00.000Z",
      premiumUnlocked: false,
      velaState: "idle",
      streakCount: 0,
      pledgedToday: false,
      nextMilestone: 7,
    };
    expect(payload.version).toBe(1);
  });
});
