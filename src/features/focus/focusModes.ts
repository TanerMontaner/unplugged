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

/** The recommended default preset (90 minutes). */
export const DEFAULT_FOCUS_PRESET = FREE_FOCUS_PRESETS.find(
  (p) => p.isRecommended,
)!;

/** Get a preset by ID, or undefined if not found. */
export function getFocusPresetById(
  id: string,
): FocusPreset | undefined {
  return FREE_FOCUS_PRESETS.find((p) => p.id === id);
}
