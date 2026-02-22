# Unplugged — Event Taxonomy

> All event names must be defined in `src/core/analytics/events.ts`.
> No ad hoc event strings in feature code.

## Naming Convention

- Snake_case: `category_action` or `category_action_detail`
- All events are string literal types (no dynamic construction)

## Event Categories

### Onboarding
- `onboarding_started`
- `onboarding_step_viewed` — properties: `{ step: string }`
- `onboarding_completed`
- `notification_permission_prompted`
- `notification_permission_result` — properties: `{ granted: boolean }`

### Core Loop (Pledge + Check-in)
- `pledge_taken` — properties: `{ pledgeText: string, localDate: string }`
- `checkin_opened`
- `checkin_completed_yes` — properties: `{ localDate: string, streakAfter: number }`
- `checkin_completed_no` — properties: `{ localDate: string, triggerCategory?: string }`
- `checkin_missed` — properties: `{ localDate: string }`
- `streak_milestone_reached` — properties: `{ milestone: number, streakCount: number }`
- `streak_updated` — properties: `{ streakCount: number, bestStreak: number }`

### Vision/Why
- `vision_created` — properties: `{ source: string }`
- `vision_edited`
- `vision_card_viewed`

### Focus Blocks
- `focus_block_started` — properties: `{ presetMinutes: number, modeId: string }`
- `focus_block_completed` — properties: `{ actualMinutes: number, interruptions: number }`
- `focus_block_interrupted`
- `focus_block_abandoned`

### Premium / Monetization
- `paywall_shown` — properties: `{ trigger: string }`
- `paywall_closed` — properties: `{ trigger: string }`
- `trial_started`
- `purchase_completed` — properties: `{ plan: string }`
- `purchase_failed`
- `purchase_restored`
- `premium_feature_tapped` — properties: `{ feature: string }`
- `premium_status_refreshed` — properties: `{ status: string }`

### Widgets
- `widget_teaser_seen`
- `widget_enabled`
- `widget_payload_updated`
- `widget_opened` — properties: `{ family: string }`
- `widget_unlock_viewed`

### Progressive Setup
- `setup_suggestion_shown` — properties: `{ promptId: string, step: number }`
- `setup_suggestion_accepted` — properties: `{ promptId: string }`
- `setup_suggestion_dismissed` — properties: `{ promptId: string }`
- `setup_suggestion_snoozed` — properties: `{ promptId: string }`

### Settings
- `settings_viewed`
- `settings_updated` — properties: `{ field: string }`
- `analytics_opt_in_changed` — properties: `{ optedIn: boolean }`
- `local_data_deleted`
- `feedback_submitted`
- `legal_link_opened` — properties: `{ link: string }`

### Notifications
- `notification_opened` — properties: `{ type: string }`
- `reminders_scheduled`
- `reminders_rescheduled`
- `reminders_disabled`

### Home
- `home_viewed`
- `retro_checkin_prompt_shown`
- `retro_checkin_opened`

### App Lifecycle
- `app_opened`
- `app_storage_migrated` — properties: `{ fromVersion: number, toVersion: number }`
