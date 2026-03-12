# Vela PNG Code Integration — Design

> **Date:** 2026-02-22
> **Status:** Approved
> **Depends on:** `docs/plans/2026-02-22-vela-mascot-asset-brief.md`
> **Scope:** Replace View-based Vela component with PNG artwork using expo-image

---

## Summary

Replace the placeholder View-based Vela flame component (`src/ui/components/Vela.tsx`)
with the actual ChatGPT-generated PNG artwork. Use `expo-image` for rendering with
built-in crossfade transitions. Keep `react-native-reanimated` for the breathing pulse
animation. Add milestone-aware asset selection.

## Decisions

- **Replace, not layer.** Swap the View-based flame entirely for PNG images.
- **expo-image.** Install as new dependency — better caching, built-in transitions.
- **Crossfade.** 400ms crossfade between states via expo-image's `transition` prop.
- **Breathing continues.** The 8-second Reanimated scale+opacity cycle stays.
- **Milestone prop.** New optional prop determines which milestone variant to show.

---

## 1. Asset Map

### State → PNG Mapping

| VelaState | DailyStatus    | Base PNG             | Milestone 30 Override   | Milestone 90 Override   |
|-----------|----------------|----------------------|-------------------------|-------------------------|
| `idle`    | `unpledged`    | `vela-idle.png`      | `vela-milestone-30.png` | `vela-milestone-90.png` |
| `lit`     | `pledged`      | `vela-pledge.png`    | `vela-milestone-30.png` | `vela-milestone-90.png` |
| `steady`  | `checked_yes`  | `vela-complete.png`  | `vela-milestone-30.png` | `vela-milestone-90.png` |
| `dim`     | `checked_no`   | `vela-miss.png`      | *(no override)*         | *(no override)*         |

**Milestone rule:** When streak ≥ 30 or ≥ 90, the milestone PNG replaces the base state
PNG for `idle`, `lit`, and `steady`. The `dim` state always shows `vela-miss.png` — Vela
dims regardless of milestone. Highest milestone wins (90 > 30).

### Asset require() Map (static imports)

```typescript
const VELA_ASSETS = {
  idle: require("../../../assets/vela/vela-idle.png"),
  lit: require("../../../assets/vela/vela-pledge.png"),
  steady: require("../../../assets/vela/vela-complete.png"),
  dim: require("../../../assets/vela/vela-miss.png"),
  milestone30: require("../../../assets/vela/vela-milestone-30.png"),
  milestone90: require("../../../assets/vela/vela-milestone-90.png"),
} as const;
```

---

## 2. Component Design

### Props (unchanged API + new milestone)

```typescript
type VelaProps = {
  state?: VelaState;    // "idle" | "lit" | "steady" | "dim"
  milestone?: number;   // 0 (default), 30, or 90
  size?: number;        // default 120
};
```

### Image Source Resolution

```typescript
function getVelaSource(state: VelaState, milestone: number): ImageSource {
  // Dim always shows miss, regardless of milestone
  if (state === "dim") return VELA_ASSETS.dim;

  // Milestone overrides for non-dim states
  if (milestone >= 90) return VELA_ASSETS.milestone90;
  if (milestone >= 30) return VELA_ASSETS.milestone30;

  // Base state
  return VELA_ASSETS[state];
}
```

### Rendering

```typescript
<Animated.View style={[container, animatedStyle]}>
  <Image
    source={getVelaSource(state, milestone)}
    style={{ width: size, height: size * 1.5 }}
    contentFit="contain"
    transition={400}
  />
</Animated.View>
```

- `Animated.View` wraps the Image for Reanimated breathing animation
- `contentFit="contain"` preserves aspect ratio within the size bounds
- `transition={400}` gives the 400ms crossfade when source changes
- Image dimensions use 1:1.5 ratio matching the PNG aspect ratio (1024×1536)

### Breathing Animation (preserved from current implementation)

```typescript
const breathe = useSharedValue(0);

useEffect(() => {
  breathe.value = withRepeat(
    withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.sin) }),
    -1, true
  );
}, [breathe]);

const animatedStyle = useAnimatedStyle(() => ({
  opacity: baseOpacity - 0.05 + breathe.value * 0.1,
  transform: [{ scale: baseScale - 0.015 + breathe.value * 0.03 }],
}));
```

State-specific base values (same as current, slightly adjusted for PNG rendering):

| State    | baseOpacity | baseScale |
|----------|-------------|-----------|
| `idle`   | 0.85        | 1.0       |
| `lit`    | 1.0         | 1.05      |
| `steady` | 0.95        | 1.02      |
| `dim`    | 0.55        | 0.95      |

Note: Opacity values are higher than the current View-based component because the PNGs
already have their own internal brightness/dimming baked in. The animation adds subtle
life, not the primary brightness differentiation.

---

## 3. Home Screen Changes

### HomeViewModel Addition

```typescript
type HomeViewModel = {
  // ... existing fields ...
  milestone: number;  // NEW: highest visual milestone reached (0, 30, or 90)
};
```

### Milestone Derivation

```typescript
function getVisualMilestone(streakCount: number): number {
  if (streakCount >= 90) return 90;
  if (streakCount >= 30) return 30;
  return 0;
}
```

Only 30 and 90 have visual PNG variants. Other milestones (7, 14, 60, 180, 365) are
badge-only — they don't change Vela's appearance.

### Usage (single line change)

```typescript
<Vela state={viewModel.velaState} milestone={viewModel.milestone} size={140} />
```

---

## 4. Files Changed

| File | Change | Lines |
|------|--------|-------|
| `package.json` | Add `expo-image` dependency | 1 |
| `src/ui/components/Vela.tsx` | Rewrite: Views → expo-image + asset map | ~60 |
| `app/(main)/home.tsx` | Add `milestone` to viewModel + pass to Vela | ~8 |

**No new files.** No type changes needed — `VelaState` stays as-is in `types/widget.ts`.

---

## 5. Implementation Steps

1. Install `expo-image`
2. Rewrite `Vela.tsx` — asset map, expo-image rendering, preserved breathing animation
3. Add `milestone` to `HomeViewModel` + `getVisualMilestone()` derivation
4. Pass `milestone` prop in home screen's `<Vela />` call
5. Visual smoke test (run app, verify all 4 states render correctly)
6. Run existing test suite (Vela has no unit tests; ensure nothing else breaks)

---

## 6. Not In Scope

- **Onboarding Vela** — Will use the same component later, no changes needed now
- **Widget images** — WidgetKit integration is a separate phase (J1.x)
- **365 celebration** — Full-screen overlay, separate component, separate task
- **At-risk state** — Asset exists (`vela-at-risk.png`) but the state isn't wired yet
  (future task). When it is, just add to the asset map
- **vela-miss_dark.png** — Alternate miss variant, not used in v1
