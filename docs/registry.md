# Unplugged — Framework & Service Registry

> Human-readable registry of all frameworks and services used in Unplugged v1.
> Machine-readable version: `docs/sources.lock.json`

## App Framework

| Name | Purpose | Version Source | Vendor Doc | Notes |
|------|---------|---------------|------------|-------|
| Expo | App framework + build system | package.json `expo` | `docs/vendor/expo-router.md` | SDK 54 |
| Expo Router | File-based routing, layouts, deep links | package.json `expo-router` | `docs/vendor/expo-router.md` | v6.x, uses app/ directory |
| React Native | Mobile UI runtime | package.json `react-native` | — | v0.81.x, New Architecture enabled |
| TypeScript | Type safety | package.json `typescript` | — | Strict mode ON |

## Core Libraries

| Name | Purpose | Version Source | Vendor Doc | Notes |
|------|---------|---------------|------------|-------|
| react-native-reanimated | Vela animations, micro-interactions | package.json | `docs/vendor/react-native-reanimated.md` | v4.x |
| expo-notifications | Local notification scheduling | package.json | `docs/vendor/expo-notifications.md` | Local-only, no push server |
| expo-haptics | Tactile feedback on pledge/check-in | package.json | `docs/vendor/expo-haptics.md` | — |
| expo-localization | Timezone detection | package.json | `docs/vendor/expo-localization.md` | — |
| expo-sharing | Milestone share cards | package.json | `docs/vendor/expo-sharing.md` | — |
| AsyncStorage | Non-sensitive local key-value storage | package.json | `docs/vendor/expo-async-storage.md` | Unencrypted — no secrets |
| expo-secure-store | Future sensitive token storage | package.json | — | Stub only in v1 |

## Backend Services

| Name | Purpose | Version Source | Vendor Doc | Notes |
|------|---------|---------------|------------|-------|
| Supabase JS | Analytics insert-only, feedback | TBD (not installed yet) | `docs/vendor/supabase-js.md`, `docs/vendor/supabase-rls.md` | Anon key only. No reads. No service_role. |

## Payments

| Name | Purpose | Version Source | Vendor Doc | Notes |
|------|---------|---------------|------------|-------|
| RevenueCat | Subscription management, entitlements | TBD (not installed yet) | `docs/vendor/revenuecat-expo.md` | Requires dev build (not Expo Go) |

## Native iOS

| Name | Purpose | Version Source | Vendor Doc | Notes |
|------|---------|---------------|------------|-------|
| Swift WidgetKit | Home/Lock screen widgets | Apple SDK | `docs/vendor/apple-widgetkit-notes.md` | Premium-only, native extension |
| App Groups | Shared data between app + widget | Apple SDK | `docs/vendor/apple-widgetkit-notes.md` | Entitlement required |

## Apple Guidelines

| Name | Purpose | Vendor Doc | Notes |
|------|---------|------------|-------|
| App Review Guidelines | Compliance | `docs/vendor/apple-app-review-guidelines.md` | Health & Fitness category |
| Screen Time / Family Controls | Future blocking features | `docs/vendor/apple-screen-time-notes.md` | NOT in v1 |
