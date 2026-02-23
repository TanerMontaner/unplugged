/**
 * Survey data persistence for onboarding v2.
 * Stores user survey answers in the UserProfileLocal record.
 */
import { getItem, setItem } from "../../core/storage/storage";
import { STORAGE_KEYS } from "../../core/storage/keys";
import type { UserProfileLocal } from "../../types";

type SurveyField = keyof Pick<
  UserProfileLocal,
  | "detoxTargets"
  | "dailyTimeLost"
  | "lifeImpacts"
  | "priorAttempts"
  | "targetStreakDays"
  | "commitmentMade"
  | "commitmentText"
>;

export async function saveSurveyField<K extends SurveyField>(
  field: K,
  value: UserProfileLocal[K],
): Promise<void> {
  const profile = await getItem<Partial<UserProfileLocal>>(
    STORAGE_KEYS.USER_PROFILE,
    {},
  );
  await setItem(STORAGE_KEYS.USER_PROFILE, { ...profile, [field]: value });
}

type SurveyData = Pick<
  UserProfileLocal,
  | "detoxTargets"
  | "dailyTimeLost"
  | "lifeImpacts"
  | "priorAttempts"
  | "targetStreakDays"
  | "commitmentMade"
  | "commitmentText"
>;

export async function getSurveyData(): Promise<Partial<SurveyData>> {
  const profile = await getItem<Partial<UserProfileLocal>>(
    STORAGE_KEYS.USER_PROFILE,
    {},
  );
  return {
    detoxTargets: profile.detoxTargets,
    dailyTimeLost: profile.dailyTimeLost,
    lifeImpacts: profile.lifeImpacts,
    priorAttempts: profile.priorAttempts,
    targetStreakDays: profile.targetStreakDays,
    commitmentMade: profile.commitmentMade,
    commitmentText: profile.commitmentText,
  };
}

const TARGET_LABELS: Record<string, string> = {
  social_media: "Social media",
  shorts_reels: "Shorts / Reels",
  gaming: "Gaming",
  news: "News",
  youtube_streaming: "YouTube / Streaming",
  dating_apps: "Dating apps",
  all_screens: "All screens",
};

export function getFormattedDetoxTargets(targets: string[]): string {
  if (targets.length === 0) return "";
  const labels = targets.map((t) => TARGET_LABELS[t] ?? t);
  if (labels.length === 1) return labels[0];
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(", ")}, and ${labels[labels.length - 1]}`;
}
