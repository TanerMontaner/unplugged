# Vela — Mascot Asset Brief

> **For:** Unplugged iOS App (Dopamine Detox Streak Tracker)
> **Date:** 2026-02-22
> **Status:** Approved for asset generation
> **Tool:** ChatGPT / DALL-E (primary)
> **Style:** Soft glow / luminous
> **Format:** PNG-first (all assets ship as PNG; vector mark deferred to post-v1)
> **Asset management:** Figma ("Unplugged — Vela Asset System")
> **Source of truth:** `docs/plans/2026-02-21-unplugged-app-design.md` §3

---

## Table of Contents

1. [Character Identity](#1-character-identity)
2. [Visual Specifications](#2-visual-specifications)
3. [State Matrix](#3-state-matrix)
4. [Milestone Evolution](#4-milestone-evolution)
5. [Asset Deliverables](#5-asset-deliverables)
6. [Size & Usage Map](#6-size--usage-map)
7. [ChatGPT Generation Workflow](#7-chatgpt-generation-workflow)
8. [Style Guide](#8-style-guide)
9. [Production Pipeline (PNG-First)](#9-production-pipeline-png-first)
10. [Figma Asset System](#10-figma-asset-system)

---

## 1. Character Identity

### Who Vela Is

Vela is the **UI metaphor for your habit state.** Not a pet. Not a buddy. Not a reward. Vela IS the streak — a living flame that reflects how you're showing up.

### Personality Traits

| Trait | Expression |
|-------|------------|
| Calm | Slow movements, never frantic |
| Present | Attentive eyes, faces you |
| Warm | Amber glow, never cold tones |
| Non-judgmental | Dims on misses, never cries or scolds |
| Quietly proud | Grows steadier with consistency, never showy |

### What Vela Is NOT

- **Not a cartoon character.** No mouth, no limbs, no accessories (until premium skins, later).
- **Not a pet to feed.** Users don't "take care of" Vela. Vela reflects their choices.
- **Not a guilt device.** Vela dims, never weeps. Stillness, not punishment.
- **Not busy.** 95% calm, 5% delight. If Vela moves too much, it becomes a distraction — the thing the app is fighting against.
- **Not childish.** Think premium meditation app, not mobile game.

### The One-Line Test

> "A flame that happens to feel alive."

If a design makes Vela feel more like "a character shaped like a flame," it's wrong. The flame IS the character.

---

## 2. Visual Specifications

### Form

```
        ╭─╮
       ╱   ╲        ← Tapered tip (soft, not sharp)
      │     │
      │ ◉ ◉ │       ← Two off-white eyes, upper third
      │     │
       ╲   ╱        ← Rounded base (droplet, not teardrop)
        ╰─╯
```

- **Silhouette:** Rounded droplet flame. Wider at bottom third, tapers to a soft (not sharp) tip.
- **Proportions:** Roughly 1:1.5 (width to height). Squat enough to feel grounded, tall enough to feel like a flame.
- **Geometry:** Minimal. No intricate linework. The form should read clearly at 40×60pt (widget size).
- **Symmetry:** Nearly symmetrical at rest. Slight organic asymmetry is fine — it's a flame, not a logo.

### Face

- **Eyes:** Two small off-white circles (`#f5f2ed`), positioned in the upper third of the body.
- **Eye shape:** Slightly rounded/oval. Not perfectly circular (too robotic) and not almond-shaped (too anime).
- **Eye size:** Small relative to body — roughly 8-10% of body width each. Understated.
- **Eye spacing:** Slightly wider than one eye-width apart. Gives a calm, open expression.
- **Pupil:** None. Solid off-white. The simplicity is the point.
- **Mouth:** None. Never. Emotion comes from motion and brightness, not facial expression.
- **Brow:** None. No eyebrows, no expression lines.

### Color

**Core palette (derived from app design system):**

| Element | Color | Hex | Notes |
|---------|-------|-----|-------|
| Flame core | Warm amber | `#e8a838` | The heart of Vela, brightest point |
| Flame mid | Soft orange | `#d4793a` | Transition zone |
| Flame outer | Deep amber | `#a85a20` | Outer edge, fading to transparency |
| Ambient glow | Amber halo | `#e8a838` at 15-20% opacity | Soft radial glow around body |
| Eyes | Off-white | `#f5f2ed` | Matches app text color |
| Background | Deep ink | `#0f0f0f` | Vela always sits on dark background |

**Rendering technique:**

- Soft radial gradient from core outward. The center is the brightest.
- NO hard edges on the body. The flame's boundary is a gradient fade, not a stroke.
- The outer 10-15% of the body blends into the background like real light falloff.
- Subtle inner luminosity — Vela looks like it's generating its own light, not being lit externally.
- A faint ambient glow halo (15-20% opacity amber) extends ~20% beyond the body edge.

### What Makes It "Premium"

The difference between a cheap flame icon and Vela:
1. **Light physics.** Vela glows from within. It doesn't have a flat fill with an outline.
2. **Gradient subtlety.** At least 3-4 color stops from core to edge, not a two-tone gradient.
3. **Ambient interaction.** The glow halo means Vela affects its surroundings. It's not floating in a void — it's casting light.
4. **Restraint.** No sparkles, no particles, no decorative elements. The glow IS the decoration.

---

## 3. State Matrix

### Overview

Vela has **5 core emotional states.** Each state modifies brightness, scale, and glow — NOT the form itself. Vela's silhouette stays the same. This is critical: animation handles state changes at runtime, but you need a **reference image for each state** to guide the animation team (you).

### State 1: Idle (Default)

> The resting state. Vela is alive but calm.

| Property | Value |
|----------|-------|
| Brightness | 100% (baseline) |
| Scale | 100% (baseline) |
| Glow halo | 15% opacity, steady |
| Eyes | Open, neutral |
| Core color | Standard amber `#e8a838` |
| Feeling | "I'm here. I'm ready." |

**Reference image notes:** Standard Vela. This is the canonical pose used for app icon, marketing, documentation. Every other state is a variation of this.

### State 2: Pledge Taken (Ignition)

> The user just lit Vela. A moment of commitment.

| Property | Value |
|----------|-------|
| Brightness | 130% — noticeably brighter |
| Scale | 105% — slightly larger |
| Glow halo | 30% opacity, warm pulse |
| Eyes | Briefly close then open (blink = acknowledgment) |
| Core color | Brighter amber, approaching `#f0b840` |
| Feeling | "You showed up. Let's go." |

**Reference image notes:** Brighter, slightly larger Vela. The glow halo is more visible. Feels like a candle that just caught its flame properly. Not an explosion — a settling-in.

### State 3: Day Completed (Yes)

> The user kept their pledge. Earned warmth.

| Property | Value |
|----------|-------|
| Brightness | 120% — warm and steady |
| Scale | 108% — slightly taller (not wider, taller) |
| Glow halo | 25% opacity + a single brief glow ring pulse |
| Eyes | Open, calm, perhaps 2% larger (contentment) |
| Core color | Rich amber `#e8a838` with a touch of gold |
| Accent | One tiny orbit spark (a small dot of light that briefly orbits Vela once) |
| Feeling | "Well done. Rest now." |

**Reference image notes:** The warmest, most "full" Vela. Not excited — satisfied. Like a candle in a still room. The orbit spark is a single small point of light that traces a partial arc, not a fireworks show.

### State 4: Miss / "Not Really"

> The user didn't keep their pledge today. Vela doesn't judge.

| Property | Value |
|----------|-------|
| Brightness | 65% — noticeably dimmer |
| Scale | 92% — slightly smaller |
| Glow halo | 8% opacity — barely visible |
| Eyes | Slow blink (not sad, just quieter) |
| Core color | Muted amber, approaching `#c08030` |
| Feeling | "It's okay. I'm still here." |

**Reference image notes:** A dimmer, smaller Vela. NOT a sad face. NOT looking away. Still facing you, still present. Just... quieter. Like a candle in a drafty room. The flame is lower but it hasn't gone out.

**Critical:** This is NOT punishment. No drooping, no tears, no cracks. Vela dims. That's it. The subtlety is what makes it powerful.

### State 5: At-Risk / Reminder (Future)

> Gentle nudge that the user hasn't pledged today.

| Property | Value |
|----------|-------|
| Brightness | 85% — slightly below normal |
| Scale | 100% — normal size |
| Glow halo | 12% opacity, slow calm pulse (not urgent) |
| Eyes | Open, patient |
| Core color | Standard amber |
| Feeling | "No rush. I'm here when you're ready." |

**Reference image notes:** Very close to idle, just slightly dimmer with a gentle pulsing glow. Vela is NOT frantic, NOT flashing, NOT "calling for attention." Patient waiting.

---

## 4. Milestone Evolution

Vela subtly changes form at streak milestones. These are **additive details** — they layer onto the base form, they don't replace it.

**Golden rule:** Milestone visuals must NOT make the home screen busier over time. Each addition is small, refined, and earned.

### Day 7 — Steady Flame

> "You've built a real habit."

| Change | Description |
|--------|-------------|
| Flame stability | Slightly steadier idle animation (less breathing variance) |
| Orbit spark | Tiny persistent spark that slowly orbits Vela (very subtle, dim) |

**Asset notes:** Same Vela + one small dot of light near the outer glow edge. The spark is NOT a satellite — it's a barely-visible ember.

### Day 30 — Lantern Cradle

> "You're protecting something real."

| Change | Description |
|--------|-------------|
| Base addition | A minimal lantern cradle appears beneath/around Vela's base |
| Cradle style | Thin amber lines, semi-transparent, geometric but soft |
| Cradle size | Extends ~15% beyond Vela's base width |

**Asset notes:** Think of a very minimal wire-frame lantern base. 2-3 thin curved lines that cup Vela from below. Not ornate — architectural. Matches the amber palette at ~40% opacity.

### Day 90 — Aura Detail

> "You've fundamentally changed."

| Change | Description |
|--------|-------------|
| Aura addition | Soft blue-green (`#5bb5a2`) accent in the outer glow |
| Aura placement | Outermost ring of the glow halo only |
| Aura opacity | 10-15% — barely there, but shifts the mood |

**Asset notes:** The blue-green is the app's "active progress" color. At 90 days, Vela's amber warmth gets a cool complement at the very edge of its glow. Feels like depth, not decoration. The core remains pure amber.

### Day 365 — Golden Hour Vela

> "A year of presence."

This is the ONE time Vela gets a special celebration. After the celebration screen, Vela returns to its daily form with a subtle permanent upgrade.

| Element | Description |
|---------|-------------|
| Celebration | Full-screen moment: Vela at 150% size, golden ambient light fills the background, "One Year of Presence" text, single slow pulse |
| Permanent change | A very subtle warm gold tint to the ambient glow (shifts from pure amber to amber-gold), permanent |
| Rule | After the celebration, Vela returns to normal daily operation. No crown, no wings, no permanent size increase |

**Asset notes:** The celebration screen is the only asset here — a special full-screen composition. The permanent change is just a color shift in the glow halo, handled in code.

---

## 5. Asset Deliverables

### Format Decision: PNG-First

> **Decided 2026-02-22:** Ship all assets as PNG. No SVG trace step.
>
> **Why:** Vela's glow-heavy, luminous art style depends on soft radial gradients and light
> falloff that vector tracing would flatten. PNG preserves the premium feel, performs better
> than complex multi-stop SVGs, and matches the ChatGPT/DALL-E output pipeline directly.
>
> **Future:** Create ONE simplified vector Vela mark later (in Figma or via AI + cleanup)
> for branding, scalable logo usage, and design system consistency. This mark should be
> generated as a separate, intentionally simplified flat-fill version — not traced from the
> glow artwork.

### Resolution Strategy

DALL-E outputs at 1024×1024 or 1024×1792. These source sizes already provide **@2x–@3x
coverage** for every in-app display size:

| Where Vela Appears | Display Size (pt) | Physical Pixels (@3x) | 1024px Source Covers |
|---------------------|--------------------|-----------------------|----------------------|
| Home (~30% width) | ~118pt | 354px | ~3x |
| Onboarding (~40%) | ~157pt | 471px | ~2x |
| Widget Small | ~170pt | 510px | ~2x |
| Widget Medium (Vela) | ~100pt | 300px | ~3x |
| App Icon | 1024px master | Apple standard | Exact match |

**Bottom line:** Ship the DALL-E outputs as-is. The 1024px sources are already sufficient
for Retina displays at every in-app usage size. iOS downscales gracefully, and soft glow
art downscales beautifully.

**Upscaling (only if needed):** For the marketing hero or if you want extra headroom,
use [Upscayl](https://upscayl.org/) (free, open source, drag-and-drop 2x/4x upscale).
Glow-based art upscales perfectly because smooth gradients are exactly what AI upscalers
handle best. Alternatives: Magnific AI (paid, web), or simply re-prompt in ChatGPT.

### Checklist

| # | Asset | Format | Source Size | Notes | Priority | Used In |
|---|-------|--------|-------------|-------|----------|---------|
| 1 | **Hero Idle** (canonical Vela) | PNG | 1024×1536 | DALL-E portrait — already @2x+ for in-app | P0 | Everywhere |
| 2 | **Pledge State** | PNG | 1024×1536 | Same | P0 | Home screen |
| 3 | **Complete State** | PNG | 1024×1536 | Same | P0 | Home screen, check-in |
| 4 | **Miss State** | PNG | 1024×1536 | Same | P0 | Home screen |
| 5 | **At-Risk State** | PNG | 1024×1536 | Same | P1 | Home screen (future) |
| 6 | **Day 30 — Lantern Cradle** | PNG | 1024×1536 | Same | P1 | Home screen |
| 7 | **Day 90 — Aura Detail** | PNG | 1024×1536 | Same | P1 | Home screen |
| 8 | **Day 365 — Celebration** | PNG | 1024×1792 | Upscale to ~1290×2796 if needed (Upscayl) | P2 | Celebration overlay |
| 9 | **App Icon** | PNG | 1024×1024 | Apple standard — ship as-is | P0 | App Store, home screen |
| 10 | **Widget Small** | PNG | 1024×1024 | DALL-E square — already @2x of 512 | P1 | WidgetKit small |
| 11 | **Widget Medium** | PNG | 1024×512 | Compose in Figma at this size | P1 | WidgetKit medium |
| 12 | **Widget Locked** | PNG | 1024×1024 | Same as small widget | P1 | Free user widget |
| 13 | **Onboarding Welcome** | PNG | 1024×1024 | DALL-E square — sufficient | P0 | Onboarding screen 1 |
| 14 | **Marketing Hero** | PNG | 2048×2048 | Upscale from 1024 via Upscayl if needed | P2 | Landing page, App Store |

### Priority Definitions

- **P0 — Blocks development.** Needed before Task 14 (C1.2) in the implementation plan. Without these, you can't build the Home screen or onboarding.
- **P1 — Blocks polish phase.** Needed before Task 47 (M1.1). Placeholder versions are okay initially.
- **P2 — Blocks launch.** Needed before Task 52 (N1.1 — App Store submission).

---

## 6. Size & Usage Map

### Where Vela Appears (and How Big)

| Screen | Vela Size | Notes |
|--------|-----------|-------|
| Onboarding Welcome | ~40% screen width | Centered, above greeting text |
| Home (daily ritual) | ~30% screen width | Upper portion, above streak number |
| Evening Check-In | ~25% screen width | Present but not dominant |
| Streak & Milestones | ~20% screen width | Smaller, beside milestone cards |
| Widget Small | ~50% widget area | Centered, with streak number below |
| Widget Medium | ~30% widget area | Left-aligned, content on right |
| App Icon | Fills frame | Simplified silhouette, no glow halo overflow |
| Celebration (365d) | ~60% screen width | Full-screen moment, temporarily larger |

### Scaling Rule

Vela should look correct at every size from 40pt (widget accessory) to 300pt (onboarding). This means:

- At **small sizes (< 80pt):** Drop the ambient glow halo. Just the core flame + eyes.
- At **medium sizes (80-200pt):** Full rendering with glow halo.
- At **large sizes (> 200pt):** Full rendering. The gradient subtlety becomes more visible and important.

---

## 7. ChatGPT Generation Workflow

### How This Works

You'll have a **single ChatGPT conversation** where you progressively build Vela through 6 phases. Each phase builds on the last. Don't start a new chat between phases — the conversation context helps ChatGPT maintain consistency.

### Before You Start

**Settings:**
- Use ChatGPT (GPT-4o with DALL-E 3)
- If given image size options, always pick square (1024×1024) or portrait (1024×1792)
- You'll do ~15-25 generations total across all phases. Budget accordingly.

**Reference images:** None needed — the prompts are self-contained. But if you have visual references you like (meditation apps, premium dark-mode UIs, candle photography), you can upload them as style reference in Phase 1.

---

### Phase 1: Concept Exploration (3-5 generations)

**Goal:** Establish the core form and style. Get the silhouette and rendering right before adding details.

#### Prompt 1A — First Concept

```
I'm designing a mascot character called Vela for a premium iOS meditation/habit app called Unplugged. Vela is a living flame — the UI metaphor for the user's daily habit streak.

CRITICAL DESIGN DIRECTION:
- Vela is NOT a cartoon character shaped like a flame
- Vela IS a flame that happens to feel alive
- Think: premium meditation app, not mobile game

VISUAL SPECS:
- Form: Rounded droplet flame silhouette. Wider at the bottom third, tapers to a soft (not sharp) tip
- Proportions: Roughly 1:1.5 width-to-height ratio
- Face: Two small off-white eyes in the upper third. No mouth. No eyebrows. Eyes are simple, slightly oval, solid off-white (#f5f2ed)
- Rendering: Soft luminous glow. Warm radial gradient from bright amber core (#e8a838) outward through soft orange to transparency
- The flame should look like it generates its own light — inner luminosity, not externally lit
- A soft ambient glow halo (faint amber, 15-20% opacity) extends beyond the body edge
- NO hard outlines. The body boundary is a gradient fade, like real light falloff
- Minimal geometry. No intricate details, no linework, no accessories

BACKGROUND: Solid dark (#0f0f0f)

MOOD: Calm, present, warm, premium. Like a single candle in a dark, still room.

Please generate this character in a centered portrait composition at high resolution.
```

#### Prompt 1B — Refinement

After the first result, use this template to iterate:

```
This is [close/getting there/not quite right]. Here's what to adjust:

- The form should be [more rounded at base / more tapered at tip / wider / narrower]
- The eyes should be [smaller / positioned higher / more spaced apart / simpler]
- The glow should be [softer / warmer / less saturated / more gradual falloff]
- The rendering feels [too cartoon / too realistic / too detailed / perfect]
- [Keep / remove] [specific element]

Please regenerate with these adjustments, keeping everything else the same.
```

#### Prompt 1C — Lock the Canonical Form

Once you have a version you like:

```
This is the one. This is canonical Vela — the "Idle" state, the default resting pose.

Before we continue, please describe back to me exactly what you see in this image in detail — the form, proportions, colors, eye placement, glow characteristics. I want to use your description as the reference for consistency in the next phases.
```

> **Why this matters:** Getting ChatGPT to describe the image back creates an internal reference it will use for consistency in later generations. This is the single most important trick for multi-image consistency in DALL-E.

---

### Phase 2: Core States (4-5 generations)

**Goal:** Generate the 4 non-idle states as variations of the canonical Vela.

#### Prompt 2A — Pledge State

```
Now generate Vela in the "Pledge Taken" state — the moment the user commits to their daily pledge. This is a moment of ignition.

Changes from the idle canonical Vela you just described:
- 30% brighter overall — the core amber shifts toward a lighter, more golden amber (#f0b840)
- Slightly larger (about 5% scale increase)
- The ambient glow halo is more visible — 30% opacity instead of 15%
- Eyes are in a gentle blink (half-closed or just-opening) — acknowledging the pledge
- Feeling: "You showed up. Let's go." Not explosive — a settling-in. Like a candle that just caught its flame properly.

Same background (#0f0f0f), same composition, same character. Just this specific emotional shift.
```

#### Prompt 2B — Day Completed State

```
Now generate Vela in the "Day Completed" state — the user kept their pledge. Earned warmth.

Changes from canonical idle:
- 20% brighter, warm and steady (not as bright as Pledge — this is contentment, not ignition)
- Slightly taller (not wider) — about 8% height increase. The flame stands a bit taller with quiet pride
- The glow halo has a single subtle ring pulse visible — like a gentle ripple of warmth
- One tiny bright dot of light (an "orbit spark") is visible near the outer edge of the glow, as if slowly orbiting Vela
- Core color: rich amber with a touch of gold
- Eyes: open, calm, maybe 2% larger than idle. Contentment
- Feeling: "Well done. Rest now." Satisfied, not excited

Same background, same composition, same character.
```

#### Prompt 2C — Miss State

```
Now generate Vela in the "Miss" state — the user didn't keep their pledge today. Vela does NOT judge.

CRITICAL: This is NOT a sad Vela. No drooping, no tears, no frown, no cracks, no dimmed eyes turning away. Vela is STILL FACING YOU, still present. Just... quieter.

Changes from canonical idle:
- 35% dimmer — noticeably less bright, but still clearly a flame
- Slightly smaller (about 8% scale reduction)
- The ambient glow halo is barely visible — just 8% opacity
- Core color shifts to a muted, deeper amber (#c08030) — less golden, more ember-like
- Eyes: still open, slightly slower blink. Patient, not sad
- Feeling: "It's okay. I'm still here." Like a candle in a slightly drafty room — the flame is lower but it hasn't gone out

Same background, same composition. The subtlety is what makes this powerful — users should feel the difference, not see a cartoon emotion.
```

#### Prompt 2D — At-Risk State

```
Now generate Vela in the "At-Risk" state — the user hasn't pledged yet today. Vela is patiently waiting.

This state is very close to Idle. The differences are subtle:
- 15% dimmer than idle — just slightly below baseline
- Same size as idle
- The glow halo has a very slow, gentle pulse feel (show this as a slightly uneven glow, as if caught mid-pulse)
- Eyes: open, patient, unchanged
- Feeling: "No rush. I'm here when you're ready." Calm. Not calling for attention.

Same background, same composition. This should look almost like idle unless compared side-by-side.
```

---

### Phase 3: Milestone Evolutions (3-4 generations)

**Goal:** Generate Vela's form changes at key streak milestones.

#### Prompt 3A — Day 30 Lantern Cradle

```
Now generate a milestone evolution of Vela: the "Day 30 — Lantern Cradle."

This is canonical idle Vela with ONE addition: a minimal lantern cradle appears at the base.

The cradle:
- Sits beneath and slightly around Vela's lower portion
- Made of 2-3 thin, curved, semi-transparent amber lines (#e8a838 at ~40% opacity)
- Geometric but soft — like minimal wire-frame architecture
- Extends about 15% beyond Vela's base width on each side
- NOT ornate. Think: a few elegant curves that suggest "protection" and "structure"
- The cradle suggests: "Your flame now has a home"

Everything else is canonical idle Vela. The cradle is the only addition.
```

#### Prompt 3B — Day 90 Aura Detail

```
Now generate the "Day 90 — Aura Detail" evolution.

This is Day 30 Vela (with lantern cradle) plus ONE more addition: a soft blue-green accent in the outermost ring of the ambient glow.

The aura:
- Color: calm blue-green (#5bb5a2) — the app's "active progress" color
- Placement: ONLY in the outermost edge of the glow halo. The core remains pure amber
- Opacity: 10-15% — barely there. You notice it as a cool complement to the warmth
- Effect: Feels like depth, not decoration. Like the flame's influence has matured and expanded

This is Vela's most "complete" everyday form. It should feel like a flame that has burned long enough to affect its entire environment.
```

#### Prompt 3C — Day 365 Celebration

```
Now generate the "Day 365 — Golden Hour Vela" celebration moment. This is a special full-screen composition, NOT a regular Vela state.

Composition:
- Vela is at 150% of normal size, centered
- The entire background shifts from deep ink (#0f0f0f) to a warm dark gradient — as if Vela's light has filled the room
- A subtle golden ambient light suffuses the scene
- Below Vela, elegant text: "One Year of Presence"
- The overall feeling is: sunrise after a long night. Warmth that earned its way in.

This is the ONE time Vela gets to be big and impressive. But still restrained — no confetti, no fireworks, no particle effects. Just overwhelming, quiet warmth. A candle that lit up the room.

Please generate in portrait orientation (1024×1792) for a full phone screen.
```

---

### Phase 4: App Icon (2-3 generations)

**Goal:** A simplified Vela that works as a 1024×1024 app icon.

#### Prompt 4A — App Icon

```
Now I need Vela as an iOS app icon (1024×1024, square with rounded corners applied by iOS).

Adaptations for app icon:
- Simplified: fewer gradient stops, no ambient glow halo (the icon edge is the boundary)
- Vela is centered and fills ~70% of the frame
- Background: the deep ink (#0f0f0f) or a very subtle dark gradient
- Eyes should be visible and clear at small sizes (the icon renders at sizes from 29pt to 180pt on various devices)
- The amber glow should feel warm even at small size — maybe slightly more saturated than the in-app version
- NO text in the icon

The icon should communicate: warmth, calm, a living flame, premium.

A user scrolling their home screen should immediately associate this icon with a feeling of intentional calm — not a game, not a social app. Something you WANT to open for a moment of peace.
```

---

### Phase 5: Widget Variants (2-3 generations)

**Goal:** Vela as it appears in iOS Home Screen widgets.

#### Prompt 5A — Widget Small (Square)

```
Generate Vela as it would appear in a small iOS Home Screen widget (square format).

Composition:
- Dark background (#0f0f0f)
- Vela takes up the upper ~50% of the widget space (small but recognizable)
- Below Vela: the number "7" in large off-white text (#f5f2ed) with "days" in smaller muted text (#6b7280)
- A thin amber accent line or subtle glow separates Vela from the streak number
- Everything is clean, minimal, legible

This is the premium "Vela Vision Widget" — the hero premium feature. It should feel like a tiny, beautiful window into the user's habit state.

Please generate at 512×512.
```

#### Prompt 5B — Widget Medium (Wide)

```
Generate the medium (wide) iOS Home Screen widget variant.

Composition:
- Dark background (#0f0f0f)
- Left ~30%: Vela (smaller scale, but recognizable with eyes and glow)
- Right ~70%: Content stack:
  - Top: "7-day streak" in off-white (#f5f2ed)
  - Middle: "Be present with my family" (the user's "why" statement) in slightly smaller off-white
  - Bottom: "Next: 14 days" in muted gray (#6b7280) with a subtle blue-green (#5bb5a2) progress indicator
- Clean dark-premium aesthetic. Legible at arm's length.

Please generate at 1024×512.
```

#### Prompt 5C — Widget Locked (Free User)

```
Generate the small widget in its "locked" free-user state.

Composition:
- Same dark background
- Instead of Vela, show a subtle, dim suggestion of Vela — like a silhouette at 20% opacity, or just the faintest amber glow
- Text: "Unlock Vela Vision Widgets" in small off-white text
- Below: "in Unplugged" in muted gray
- Feeling: premium but not aggressive. The user should think "that looks nice, I want that" — not "ugh, another paywall"

Please generate at 512×512.
```

---

### Phase 6: Marketing Hero (1-2 generations)

**Goal:** A larger, richer composition for the landing page and App Store marketing.

#### Prompt 6A — Marketing Hero

```
Generate a marketing hero image for the Unplugged app landing page.

Composition:
- Landscape-ish format, 2048×2048 (will be cropped for different uses)
- Canonical Vela, large, centered-left
- Ambient glow fills the space warmly
- On the right side, leave space for marketing text (will be overlaid later): "Take back your attention"
- The overall scene should feel like: one calm flame in a vast dark space — but the warmth is enough
- Premium, aspirational, calm. This should make someone stop scrolling.

NO text in the image itself — just the visual composition.
```

---

## 8. Style Guide

### Do's

- **Do** keep Vela centered and upright in all compositions
- **Do** use the full gradient rendering at sizes > 80pt
- **Do** let Vela "breathe" — always leave at least 20% padding around the glow halo
- **Do** keep the background dark. Vela is designed for `#0f0f0f`. On lighter backgrounds, Vela loses its defining characteristic (being a light source)
- **Do** use amber sparingly outside of Vela. If everything is amber, Vela stops feeling special
- **Do** simplify for small sizes — drop the glow halo below 80pt, drop milestone details below 120pt

### Don'ts

| Forbidden | Why |
|-----------|-----|
| Adding a mouth | Emotion through motion, not facial features |
| Adding limbs or hands | Vela is a flame, not a character in a flame costume |
| Adding accessories (hat, glasses, etc.) | Reserved for future premium skins. None in v1 |
| Hard outline / stroke | Destroys the luminous rendering. Vela has no edges |
| Placing on light background | Vela IS a light source. On white, it's just an orange blob |
| Multiple Velas | There is one Vela. It represents YOU. Not a species |
| Sparkle/particle effects | 95% calm, 5% delight. Sparkles are 100% noise |
| Sad expressions on miss state | Vela dims. That's it. No cartoon sadness |
| Frantic movement on at-risk | Patient waiting. Never "notice me!" energy |
| Making eyes too large | Vela is a flame that feels alive, not a character with big eyes |
| Using Vela as a button | Vela is the state indicator, not an interactive control |

### Color Usage Rules

```
┌─────────────────────────────────────────────┐
│              AMBER HIERARCHY                 │
│                                              │
│  Vela core (#e8a838)     ← Most amber       │
│  Milestone accents       ← Some amber        │
│  UI earned moments       ← Hint of amber     │
│  Everything else         ← No amber          │
│                                              │
│  Rule: Amber always traces back to Vela.     │
│  If it glows amber, it's because Vela is     │
│  the source. This makes the whole app feel   │
│  like Vela's warmth extends outward.         │
└─────────────────────────────────────────────┘
```

---

## 9. Production Pipeline (PNG-First)

### From AI Output to Code-Ready Asset

```
Phase 1: GENERATE (ChatGPT/DALL-E)
    │
    ├── Generate concepts using Phase 1-6 prompts (§7)
    ├── Pick favorites (save all PNGs, name clearly)
    ├── Get the canonical idle Vela locked first
    └── Generate at highest available resolution
         │
Phase 2: ORGANIZE (Figma — see §10)
    │
    ├── Drop all source PNGs into Figma (00_Source page)
    ├── Build foundation styles (01_Foundation)
    ├── Set up Vela components with state variants (02_Vela_States)
    ├── Compose widgets, icon, and hero in their pages
    └── Place final export-ready frames on 99_Exports
         │
Phase 3: COMPRESS (Critical for PNG shipping)
    │
    ├── Run all exports through TinyPNG or pngquant
    │   (lossy mode — visually lossless for glow-based art)
    ├── Target file sizes:
    │   ├── Widget PNGs: < 300KB each
    │   ├── State PNGs: < 500KB each
    │   ├── Hero PNG: < 1MB
    │   └── App icon: < 200KB
    ├── Verify: no banding in gradients after compression
    └── Verify: glow edges still look smooth (no dithering artifacts)
         │
Phase 4: IMPLEMENT
    │
    ├── Drop compressed assets into: assets/vela/
    │   ├── vela-idle.png
    │   ├── vela-pledge.png
    │   ├── vela-complete.png
    │   ├── vela-miss.png
    │   ├── vela-at-risk.png
    │   ├── vela-milestone-30.png
    │   ├── vela-milestone-90.png
    │   ├── vela-365-celebration.png
    │   ├── vela-icon-1024.png
    │   ├── vela-widget-small.png
    │   ├── vela-widget-medium.png
    │   ├── vela-widget-locked.png
    │   └── vela-marketing-hero.png
    │
    ├── Use Expo Image with appropriate caching
    │   (single resolution per asset — 1024px sources are already
    │   @2x+ for all in-app display sizes)
    ├── Xcode Asset Catalog: drop the one PNG per asset slot
    │   (no need for separate @1x/@2x/@3x files)
    └── State transitions: handled by react-native-reanimated
        (animate between states by interpolating brightness,
        scale, and opacity — not by swapping images)
```

### Naming Convention

```
Source files (Figma exports — human-readable):
  Vela_Idle_Canon_1024x1536.png
  Vela_Pledge_1024x1536.png
  Widget_Small_7days_1024.png
  Widget_Medium_7dayStreak_1024x512.png
  Hero_Landing_NoText_2048.png

Code-ready files (in assets/vela/ — one file per asset):
  vela-{state}.png

  States: idle, pledge, complete, miss, at-risk
  Milestones: milestone-30, milestone-90, 365-celebration
  Special: icon-1024, widget-small, widget-medium, widget-locked, marketing-hero
```

### Quality Checklist

Before considering an asset "done":

- [ ] Renders correctly on `#0f0f0f` background
- [ ] Eyes are visible and clear at the smallest intended usage size
- [ ] Glow halo doesn't clip at intended padding
- [ ] Colors match the hex values in §2 (check with eyedropper)
- [ ] No visible DALL-E artifacts (weird textures, extra elements, text)
- [ ] Transparent background (no opaque rectangle behind the flame)
- [ ] File size is within targets (widgets < 300KB, states < 500KB, hero < 1MB)
- [ ] Named correctly per naming convention
- [ ] No gradient banding after compression (check in smooth glow areas)
- [ ] Glow edges still smooth after compression (no dithering artifacts)
- [ ] Icon tested at QA preview sizes: 29pt, 60pt, 120pt, 180pt

---

## 10. Figma Asset System

### Overview

All Vela assets are managed in a single Figma file: **Unplugged — Vela Asset System**.
This is the source of truth for compositions, exports, and visual consistency. The file
uses PNG source images (generated via ChatGPT/DALL-E) organized into a clean page structure.

### File Structure

```
Unplugged — Vela Asset System
│
├── 00_Source
│   All raw generated images (Idle, Pledge, Miss, At-Risk, Day 30,
│   Day 90, Day 365, icon, widgets, hero). Drop everything here.
│   This is your archive — never delete source images.
│
├── 01_Foundation
│   Colors, text styles, glow styles, spacing guide.
│   Build once, reference everywhere.
│
├── 02_Vela_States
│   Canonical idle, Pledge, Miss, At-Risk, Day 30/90 versions.
│   Each state is a Figma component variant.
│
├── 03_Widgets
│   Small widget (1024×1024)
│   Medium widget (1024×512)
│   Locked widget (1024×1024)
│
├── 04_Icon
│   App icon (1024×1024)
│   QA preview frames (180, 120, 60, 29)
│
├── 05_Marketing
│   Hero image (2048×2048 — upscale from 1024 if needed)
│   Alternate crops
│
└── 99_Exports
    Final export-ready frames ONLY.
    No references, no drafts, no notes.
    When you export, nothing wrong can leave this page.
```

### 10.1 Foundation (01_Foundation)

#### Color Styles

Create Figma color styles (or variables) for the core palette:

| Name | Hex | Usage |
|------|-----|-------|
| Ink / Background | `#0f0f0f` | All dark backgrounds |
| Vela Amber | `#e8a838` | Flame core, glow, accents |
| Pledge Amber | `#f0b840` | Brighter pledge state |
| Miss Ember | `#c08030` | Dimmed miss state |
| Eyes / Off-white | `#f5f2ed` | Eyes, primary text |
| Aura Accent | `#5bb5a2` | Progress bar, Day 90 aura |
| Muted Text | `#6b7280` | Secondary/meta text |

#### Text Styles

| Name | Weight | Color | Usage |
|------|--------|-------|-------|
| Widget Title | Semibold | Off-white | Widget headers |
| Widget Body | Regular | Off-white | Widget body text |
| Widget Meta | Regular | Muted gray | Secondary info, labels |
| Widget Number | Bold, large | Off-white | Streak count display |

### 10.2 Vela Components (02_Vela_States)

#### Building the Component (Beginner-Friendly)

Since the art is AI-generated, don't try to draw Vela from scratch in Figma.

1. Drag the canonical Idle PNG into `02_Vela_States`
2. Place inside a frame with dark background (`#0f0f0f`)
3. Scale and crop to the preferred canonical composition
4. Select the full setup → **Create Component** → name it: `Vela / Idle / Canon`

#### Variant Structure

Use Figma component properties (not separate top-level components):

```
Vela / Canon
  ├── State = Idle (default)
  ├── State = Pledge
  ├── State = Miss
  ├── State = At-Risk
  ├── Milestone = None | Day30 | Day90
```

Duplicate the base component for each variant. Swap the inner PNG image for
each state. This way, widgets and icon compositions reference ONE Vela component
and swap states via the properties panel.

#### Glow Tweaks in Figma (Without Re-Generating AI)

For subtle adjustments, add Figma layer effects:

- Soft ellipse behind Vela
- Fill: amber (`#e8a838`) or blue-green (`#5bb5a2` for Day 90)
- Add **Layer Blur** (not background blur)
- Lower opacity (8–30%)

Useful for:
- At-Risk pulse feel
- Day 90 outer aura tint
- Hero image ambient warmth

### 10.3 Widget Compositions (03_Widgets)

#### A) Small Widget — Vela Vision

| Property | Value |
|----------|-------|
| Frame | 1024 × 1024 |
| Name | `Widget / Small / VelaVision` |

**Structure:**
```
┌─────────────────┐
│                 │
│    [ Vela ]     │  ← ~50% height
│                 │
│ ─ ─ ─ ─ ─ ─ ─ │  ← 1-2px amber divider, low opacity
│                 │
│      7          │  ← Large off-white number
│     days        │  ← Small muted text
│                 │
└─────────────────┘
```

Build with Auto Layout: top sub-frame (fixed height) + divider line + bottom sub-frame (centered text).

**Export:** PNG 1024×1024

#### B) Medium Widget — Streak + Why

| Property | Value |
|----------|-------|
| Frame | 1024 × 512 |
| Name | `Widget / Medium / Streak+Why` |

**Structure:**
```
┌──────────┬──────────────────────────┐
│          │ 7-day streak             │
│  [Vela]  │ Be present with my family│
│  ~30%    │ Next: 14 days  ████░░░░  │
│          │                 ~70%     │
└──────────┴──────────────────────────┘
```

**Progress bar component** (build as its own reusable component):
- Track: dark muted fill
- Fill: blue-green `#5bb5a2`
- Marker dots/ticks (optional)
- Progress property: 0–100% (auto-sizing fill layer)
- Do NOT place marker exactly on target unless reached

**Export:** PNG 1024×512

#### C) Locked Widget — Free User

| Property | Value |
|----------|-------|
| Frame | 1024 × 1024 |
| Name | `Widget / Small / Locked` |

**Structure:**
- Dark background
- Very faint Vela silhouette/glow (15-20% opacity)
- Centered text: "Unlock Vela Vision Widgets" (off-white, small)
- Below: "in Unplugged" (muted gray)
- Keep subtle — aspirational, not salesy

**Export:** PNG 1024×1024

### 10.4 App Icon (04_Icon)

| Property | Value |
|----------|-------|
| Frame | 1024 × 1024 |
| Background | `#0f0f0f` or very subtle dark gradient |

**Build notes:**
- Vela centered, fills ~70% of frame
- No text
- Eyes slightly clearer/bigger for small-size readability
- Reduce or remove ambient halo for icon clarity
- No glow halo overflow past the icon boundary

**QA previews** (duplicate frame or export presets):
- 180×180, 120×120, 60×60, 29×29
- Check eye visibility and silhouette clarity at each size

**Export:** PNG @1x (1024×1024) — this is the master icon (Apple standard)

### 10.5 Marketing Hero (05_Marketing)

| Property | Value |
|----------|-------|
| Frame | 2048 × 2048 |
| Name | `Hero / Landing / Vela` |

**Build notes:**
- Vela large, centered-left
- Warm ambient glow fills left/center area
- Right side intentionally emptier (for text overlay in web/marketing)
- No text in the image itself
- Dark-to-warm gradient background

**Export:**
- PNG @1x (2048×2048) — master quality archive
- JPG (web) — smaller file for landing page use (if needed)

### 10.6 Export Page (99_Exports)

The `99_Exports` page contains **only** clean, final export-ready frames.

Rules:
- No references, no drafts, no notes on this page
- Every frame is named with the export naming convention
- When you export, nothing wrong can leave this page

### 10.7 Vector Vela Mark (Future)

> **Status:** Do later. Not needed for v1.

When ready:
1. Generate a **separate, intentionally simplified** Vela in ChatGPT — flat amber fill, no gradient, clear silhouette
2. Import into Figma
3. Use **Figma Vectorize** (Figma AI, available on paid plans) to convert to editable vector paths
4. Clean up paths manually
5. Use for: brand mark, scalable logo, future motion/design system

**Do NOT** vectorize the full glow-heavy artwork — it produces messy results around soft edges. The vector mark is a separate, minimal version of Vela designed for scaling.

### 10.8 Figma Skills You'll Actually Use

You don't need to learn all of Figma. For this project, focus on:

| Feature | What You Use It For |
|---------|---------------------|
| Frames | Your canvases (widget, icon, hero sizes) |
| Auto Layout | Widget text stacks (vertical alignment, spacing) |
| Effects | Blur/glow tweaks on Vela |
| Components + Variants | Reuse Vela across compositions, swap states |
| Export panel | PNG/JPG export |
| Copy as PNG | Quick transfers to other tools |

---

## Appendix: Quick Reference Card

```
┌───────────────────────────────────────────────────────────┐
│                     VELA AT A GLANCE                       │
│                                                            │
│  Form:    Rounded droplet flame, soft tip                  │
│  Face:    Two off-white eyes, no mouth, upper third        │
│  Core:    #e8a838 (warm amber)                             │
│  Glow:    Radial gradient, 15-20% opacity halo             │
│  BG:      Always #0f0f0f (deep ink)                        │
│  Style:   Luminous, inner-lit, no hard edges               │
│  Rule:    "A flame that happens to feel alive"             │
│  Motion:  95% calm, 5% delight                             │
│                                                            │
│  Format:  PNG-first (preserves glow-based premium look)    │
│  System:  Figma — "Unplugged — Vela Asset System"          │
│  Vector:  Deferred — one simplified mark post-v1           │
│                                                            │
│  States:  idle → pledge → complete/miss → milestone        │
│  Changes: brightness, scale, glow — NOT form               │
│  Res:     1024px DALL-E sources are already @2x+ in-app    │
│                                                            │
│  P0 assets needed before: Task 14 (C1.2)                   │
│  All assets needed before: Task 52 (N1.1)                  │
└───────────────────────────────────────────────────────────┘
```
