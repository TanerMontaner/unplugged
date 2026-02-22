/**
 * Focus mode presets — data-driven, no logic.
 * 90-minute preset is the recommended default.
 */
import type { FocusPreset } from "./contracts";

/** Free-tier presets available to all users. */
export const FREE_FOCUS_PRESETS: readonly FocusPreset[] = [
  {
    id: "focus_25",
    label: "Quick Focus",
    minutes: 25,
    isPremium: false,
    isRecommended: false,
    targetKind: "time",
    modeType: "time",
  },
  {
    id: "focus_45",
    label: "Deep Work",
    minutes: 45,
    isPremium: false,
    isRecommended: false,
    targetKind: "time",
    modeType: "time",
  },
  {
    id: "focus_90",
    label: "Ultra Focus",
    minutes: 90,
    isPremium: false,
    isRecommended: true,
    targetKind: "time",
    modeType: "time",
  },
] as const;

/** Premium-tier presets — require active subscription. */
export const PREMIUM_FOCUS_PRESETS: readonly FocusPreset[] = [
  {
    id: "focus_exam",
    label: "Exam Mode",
    minutes: 120,
    isPremium: true,
    isRecommended: false,
    targetKind: "time",
    modeType: "time",
  },
  {
    id: "focus_writing",
    label: "Writing Mode",
    minutes: 60,
    isPremium: true,
    isRecommended: false,
    targetKind: "time",
    modeType: "time",
  },
  {
    id: "focus_film",
    label: "Film Mode",
    minutes: 150,
    isPremium: true,
    isRecommended: false,
    targetKind: "time",
    modeType: "time",
  },
] as const;

/** All presets (free + premium). */
export const ALL_FOCUS_PRESETS: readonly FocusPreset[] = [
  ...FREE_FOCUS_PRESETS,
  ...PREMIUM_FOCUS_PRESETS,
];

/** The recommended default preset (90 minutes). */
export const DEFAULT_FOCUS_PRESET = FREE_FOCUS_PRESETS.find(
  (p) => p.isRecommended,
)!;

/** Get a preset by ID from all presets, or undefined if not found. */
export function getFocusPresetById(
  id: string,
): FocusPreset | undefined {
  return ALL_FOCUS_PRESETS.find((p) => p.id === id);
}

/** Get presets available to the user based on premium status. */
export function getAvailablePresets(isPremium: boolean): readonly FocusPreset[] {
  return isPremium ? ALL_FOCUS_PRESETS : FREE_FOCUS_PRESETS;
}
