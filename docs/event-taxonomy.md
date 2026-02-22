# Unplugged — Event Taxonomy

> Single source of truth: `src/core/analytics/events.ts`
> All event names must be defined there. No ad hoc strings in feature code.

## Naming Convention

- Snake_case: `category_action` or `category_action_detail`
- All events are string literal types (no dynamic construction)

## App Lifecycle

| Event | Trigger | Payload Keys | Purpose |
|-------|---------|-------------|---------|
| `app_opened` | App launch / foreground | — | Session tracking, retention |

## Onboarding

| Event | Trigger | Payload Keys | Purpose |
|-------|---------|-------------|---------|
| `onboarding_step_viewed` | Each onboarding screen shown | `step` | Funnel analysis |
| `onboarding_completed` | Final onboarding step done | — | Activation metric |

## Why / Vision

| Event | Trigger | Payload Keys | Purpose |
|-------|---------|-------------|---------|
| `why_created` | User sets initial why | `characterCount` | Activation |
| `why_updated` | User edits why | `characterCount` | Engagement |

## Core Loop

| Event | Trigger | Payload Keys | Purpose |
|-------|---------|-------------|---------|
| `pledge_taken` | Morning pledge confirmed | `localDate` | Daily activation |
| `evening_checkin_submitted` | Evening check-in answer | `answer`, `streakCount` | Promise completion rate |
| `streak_updated` | Streak count changes | `newCount`, `previousCount` | Retention health |
| `retro_checkin_prompt_shown` | Retro check-in banner shown | `targetDate` | Engagement recovery |

## Milestones

| Event | Trigger | Payload Keys | Purpose |
|-------|---------|-------------|---------|
| `milestones_viewed` | Milestones screen opened | — | Feature usage |
| `milestone_share_initiated` | Share card action started | `milestoneDay` | Virality |

## Progressive Setup

| Event | Trigger | Payload Keys | Purpose |
|-------|---------|-------------|---------|
| `progressive_prompt_shown` | Setup prompt displayed | `promptId` | Feature discovery |
| `progressive_prompt_accepted` | User taps CTA | `promptId` | Adoption |
| `progressive_prompt_snoozed` | User snoozes prompt | `promptId` | User sentiment |
| `progressive_prompt_dismissed` | User dismisses prompt | `promptId` | User sentiment |

## Focus Blocks

| Event | Trigger | Payload Keys | Purpose |
|-------|---------|-------------|---------|
| `focus_block_started` | Session begins | `presetId`, `targetMinutes` | Feature usage |
| `focus_block_completed` | Session completed naturally | `presetId`, `targetMinutes`, `actualMinutes`, `interruptions` | Effectiveness |
| `focus_block_interrupted` | User taps "I got distracted" | `presetId`, `interruptionNumber` | Pattern tracking |
| `focus_block_abandoned` | User ends session early | `presetId`, `elapsedMinutes` | Drop-off analysis |

## Premium / Paywall

| Event | Trigger | Payload Keys | Purpose |
|-------|---------|-------------|---------|
| `paywall_shown` | Paywall screen displayed | `trigger` | Conversion funnel |
| `paywall_closed` | User closes paywall | `action` | Conversion analysis |
| `trial_started` | Free trial activated | — | Monetization |
| `purchase_completed` | Subscription purchased | `plan` | Revenue |
| `purchase_failed` | Purchase error | `errorCode` | Debugging |
| `purchase_restored` | Purchase restored | — | Support metric |
| `premium_feature_tapped` | Locked feature tapped | `feature` | Demand signal |

## Widgets

| Event | Trigger | Payload Keys | Purpose |
|-------|---------|-------------|---------|
| `widget_opened` | Widget tap opens app | — | Widget engagement |
| `widget_unlock_viewed` | Widget upgrade prompt seen | — | Conversion |
| `widget_payload_updated` | Widget data refreshed | — | Data freshness |

## Settings

| Event | Trigger | Payload Keys | Purpose |
|-------|---------|-------------|---------|
| `settings_viewed` | Settings screen opened | — | Feature usage |
| `settings_updated` | A setting changed | `setting`, `value` | Preferences |
| `analytics_opt_in_changed` | Analytics toggle changed | `enabled` | Compliance |

## Feedback

| Event | Trigger | Payload Keys | Purpose |
|-------|---------|-------------|---------|
| `feedback_submitted` | Feedback form submitted | `category` | Product insight |
