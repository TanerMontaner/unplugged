import {
  saveSurveyField,
  getSurveyData,
  getFormattedDetoxTargets,
} from "../../src/features/onboarding/surveyData";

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

describe("saveSurveyField", () => {
  it("saves detoxTargets to user profile", async () => {
    await saveSurveyField("detoxTargets", ["social_media", "gaming"]);
    const data = await getSurveyData();
    expect(data.detoxTargets).toEqual(["social_media", "gaming"]);
  });

  it("saves dailyTimeLost to user profile", async () => {
    await saveSurveyField("dailyTimeLost", "4-6h");
    const data = await getSurveyData();
    expect(data.dailyTimeLost).toBe("4-6h");
  });

  it("preserves existing profile fields", async () => {
    await saveSurveyField("detoxTargets", ["gaming"]);
    await saveSurveyField("dailyTimeLost", "2-4h");
    const data = await getSurveyData();
    expect(data.detoxTargets).toEqual(["gaming"]);
    expect(data.dailyTimeLost).toBe("2-4h");
  });
});

describe("getFormattedDetoxTargets", () => {
  it("formats single target", () => {
    expect(getFormattedDetoxTargets(["social_media"])).toBe("Social media");
  });

  it("formats multiple targets with 'and'", () => {
    expect(getFormattedDetoxTargets(["social_media", "gaming"])).toBe(
      "Social media and Gaming",
    );
  });

  it("formats three+ targets", () => {
    expect(
      getFormattedDetoxTargets(["social_media", "gaming", "news"]),
    ).toBe("Social media, Gaming, and News");
  });

  it("returns empty string for empty array", () => {
    expect(getFormattedDetoxTargets([])).toBe("");
  });
});
