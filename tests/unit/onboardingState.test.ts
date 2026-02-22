import {
  getOnboardingProgress,
  saveOnboardingProgress,
  savePartialOnboardingState,
  advanceOnboardingStep,
  resetOnboardingState,
} from "../../src/features/onboarding/state";
import {
  isOnboardingComplete,
  isReadyForFirstPledge,
  isReadyForReminderSetup,
  getWhyPreviewShort,
  getNextOnboardingStep,
} from "../../src/features/onboarding/selectors";
import type { OnboardingProgress } from "../../src/types";

// Mock AsyncStorage
const mockStore: Record<string, string> = {};
jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: {
    getItem: jest.fn((key: string) => Promise.resolve(mockStore[key] ?? null)),
    setItem: jest.fn((key: string, value: string) => {
      mockStore[key] = value;
      return Promise.resolve();
    }),
    removeItem: jest.fn((key: string) => {
      delete mockStore[key];
      return Promise.resolve();
    }),
    getAllKeys: jest.fn(() => Promise.resolve(Object.keys(mockStore))),
    multiRemove: jest.fn((keys: string[]) => {
      keys.forEach((k) => delete mockStore[k]);
      return Promise.resolve();
    }),
  },
}));

beforeEach(() => {
  Object.keys(mockStore).forEach((k) => delete mockStore[k]);
});

describe("onboarding state", () => {
  describe("getOnboardingProgress", () => {
    it("returns default progress when no state is stored", async () => {
      const progress = await getOnboardingProgress();
      expect(progress.currentStep).toBe("welcome");
      expect(progress.completed).toBe(false);
      expect(progress.whySet).toBe(false);
      expect(progress.firstPledgeTaken).toBe(false);
      expect(progress.reminderTimeSet).toBe(false);
    });

    it("returns stored progress when state exists", async () => {
      const stored: OnboardingProgress = {
        currentStep: "name",
        completed: false,
        whySet: true,
        firstPledgeTaken: false,
        reminderTimeSet: false,
      };
      await saveOnboardingProgress(stored);
      const progress = await getOnboardingProgress();
      expect(progress.currentStep).toBe("name");
      expect(progress.whySet).toBe(true);
    });
  });

  describe("saveOnboardingProgress", () => {
    it("persists full progress", async () => {
      const progress: OnboardingProgress = {
        currentStep: "why",
        completed: false,
        whySet: false,
        firstPledgeTaken: false,
        reminderTimeSet: false,
      };
      await saveOnboardingProgress(progress);
      const loaded = await getOnboardingProgress();
      expect(loaded).toEqual(progress);
    });
  });

  describe("savePartialOnboardingState", () => {
    it("merges a partial update into existing state", async () => {
      const initial: OnboardingProgress = {
        currentStep: "why",
        completed: false,
        whySet: false,
        firstPledgeTaken: false,
        reminderTimeSet: false,
      };
      await saveOnboardingProgress(initial);
      await savePartialOnboardingState({ whySet: true, currentStep: "name" });
      const loaded = await getOnboardingProgress();
      expect(loaded.whySet).toBe(true);
      expect(loaded.currentStep).toBe("name");
      expect(loaded.firstPledgeTaken).toBe(false);
    });

    it("works when no state exists yet (merges into default)", async () => {
      await savePartialOnboardingState({ currentStep: "why" });
      const loaded = await getOnboardingProgress();
      expect(loaded.currentStep).toBe("why");
      expect(loaded.completed).toBe(false);
    });
  });

  describe("advanceOnboardingStep", () => {
    it("advances to the specified step", async () => {
      const result = await advanceOnboardingStep("why");
      expect(result.currentStep).toBe("why");
    });

    it("marks whySet when advancing past why", async () => {
      await advanceOnboardingStep("why");
      const result = await advanceOnboardingStep("name");
      expect(result.whySet).toBe(true);
    });

    it("marks firstPledgeTaken when advancing past first_pledge", async () => {
      await advanceOnboardingStep("why");
      await advanceOnboardingStep("name");
      await advanceOnboardingStep("first_pledge");
      const result = await advanceOnboardingStep("reminder_time");
      expect(result.firstPledgeTaken).toBe(true);
    });

    it("marks reminderTimeSet when advancing past reminder_time", async () => {
      await advanceOnboardingStep("why");
      await advanceOnboardingStep("name");
      await advanceOnboardingStep("first_pledge");
      await advanceOnboardingStep("reminder_time");
      const result = await advanceOnboardingStep("complete");
      expect(result.reminderTimeSet).toBe(true);
      expect(result.completed).toBe(true);
    });

    it("marks completed when advancing to complete", async () => {
      const result = await advanceOnboardingStep("complete");
      expect(result.completed).toBe(true);
    });
  });

  describe("resetOnboardingState", () => {
    it("resets to initial state", async () => {
      await saveOnboardingProgress({
        currentStep: "name",
        completed: false,
        whySet: true,
        firstPledgeTaken: false,
        reminderTimeSet: false,
      });
      await resetOnboardingState();
      const progress = await getOnboardingProgress();
      expect(progress.currentStep).toBe("welcome");
      expect(progress.completed).toBe(false);
      expect(progress.whySet).toBe(false);
    });
  });

  describe("resume after interrupt", () => {
    it("preserves progress across save/load cycles", async () => {
      await advanceOnboardingStep("why");
      await advanceOnboardingStep("name");
      // Simulate app restart — just load again
      const progress = await getOnboardingProgress();
      expect(progress.currentStep).toBe("name");
      expect(progress.whySet).toBe(true);
      expect(progress.firstPledgeTaken).toBe(false);
    });

    it("resumes from partially completed state", async () => {
      await savePartialOnboardingState({
        currentStep: "first_pledge",
        whySet: true,
      });
      const progress = await getOnboardingProgress();
      expect(progress.currentStep).toBe("first_pledge");
      expect(progress.whySet).toBe(true);
      expect(progress.completed).toBe(false);
    });
  });
});

describe("onboarding selectors", () => {
  describe("isOnboardingComplete", () => {
    it("returns false for default state", () => {
      const progress: OnboardingProgress = {
        currentStep: "welcome",
        completed: false,
        whySet: false,
        firstPledgeTaken: false,
        reminderTimeSet: false,
      };
      expect(isOnboardingComplete(progress)).toBe(false);
    });

    it("returns true when completed is true", () => {
      const progress: OnboardingProgress = {
        currentStep: "complete",
        completed: true,
        whySet: true,
        firstPledgeTaken: true,
        reminderTimeSet: true,
      };
      expect(isOnboardingComplete(progress)).toBe(true);
    });

    it("returns false when completed but missing required fields", () => {
      const progress: OnboardingProgress = {
        currentStep: "complete",
        completed: true,
        whySet: false,
        firstPledgeTaken: true,
        reminderTimeSet: true,
      };
      expect(isOnboardingComplete(progress)).toBe(false);
    });
  });

  describe("isReadyForFirstPledge", () => {
    it("returns false before why is set", () => {
      const progress: OnboardingProgress = {
        currentStep: "why",
        completed: false,
        whySet: false,
        firstPledgeTaken: false,
        reminderTimeSet: false,
      };
      expect(isReadyForFirstPledge(progress)).toBe(false);
    });

    it("returns true when why is set and pledge not taken", () => {
      const progress: OnboardingProgress = {
        currentStep: "first_pledge",
        completed: false,
        whySet: true,
        firstPledgeTaken: false,
        reminderTimeSet: false,
      };
      expect(isReadyForFirstPledge(progress)).toBe(true);
    });

    it("returns false when pledge already taken", () => {
      const progress: OnboardingProgress = {
        currentStep: "reminder_time",
        completed: false,
        whySet: true,
        firstPledgeTaken: true,
        reminderTimeSet: false,
      };
      expect(isReadyForFirstPledge(progress)).toBe(false);
    });
  });

  describe("isReadyForReminderSetup", () => {
    it("returns false before pledge taken", () => {
      const progress: OnboardingProgress = {
        currentStep: "first_pledge",
        completed: false,
        whySet: true,
        firstPledgeTaken: false,
        reminderTimeSet: false,
      };
      expect(isReadyForReminderSetup(progress)).toBe(false);
    });

    it("returns true when pledge taken and reminder not set", () => {
      const progress: OnboardingProgress = {
        currentStep: "reminder_time",
        completed: false,
        whySet: true,
        firstPledgeTaken: true,
        reminderTimeSet: false,
      };
      expect(isReadyForReminderSetup(progress)).toBe(true);
    });

    it("returns false when reminder already set", () => {
      const progress: OnboardingProgress = {
        currentStep: "complete",
        completed: false,
        whySet: true,
        firstPledgeTaken: true,
        reminderTimeSet: true,
      };
      expect(isReadyForReminderSetup(progress)).toBe(false);
    });
  });

  describe("getWhyPreviewShort", () => {
    it("returns undefined when no why is provided", () => {
      expect(getWhyPreviewShort(undefined)).toBeUndefined();
    });

    it("returns the why as-is when under limit", () => {
      expect(getWhyPreviewShort("Be present")).toBe("Be present");
    });

    it("truncates to 42 chars with ellipsis when over limit", () => {
      const longWhy = "I want to be more present with my family and friends every day";
      const result = getWhyPreviewShort(longWhy);
      expect(result!.length).toBeLessThanOrEqual(42);
      expect(result!.endsWith("…")).toBe(true);
    });

    it("returns empty string as undefined", () => {
      expect(getWhyPreviewShort("")).toBeUndefined();
    });
  });

  describe("getNextOnboardingStep", () => {
    it("returns why after welcome", () => {
      expect(getNextOnboardingStep("welcome")).toBe("why");
    });

    it("returns name after why", () => {
      expect(getNextOnboardingStep("why")).toBe("name");
    });

    it("returns first_pledge after name", () => {
      expect(getNextOnboardingStep("name")).toBe("first_pledge");
    });

    it("returns reminder_time after first_pledge", () => {
      expect(getNextOnboardingStep("first_pledge")).toBe("reminder_time");
    });

    it("returns complete after reminder_time", () => {
      expect(getNextOnboardingStep("reminder_time")).toBe("complete");
    });

    it("returns undefined after complete (no next step)", () => {
      expect(getNextOnboardingStep("complete")).toBeUndefined();
    });
  });
});
