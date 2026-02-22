# Unplugged — Implementation Rules

> **Status:** Enforced. All code changes must comply.

## Non-Negotiable Rules

1. **Do not invent APIs.** Use only package versions in `package.json` and docs in `/docs/vendor/`.
2. **Do not change product decisions** listed in the design doc.
3. **Do not add packages** without explicit approval.
4. **Do not weaken privacy** (no extra data collection, no tracking without consent).
5. **Do not add medical claims** to any user-facing copy.
6. **Do not refactor unrelated files.**
7. **Do not touch native iOS widget files** unless the task explicitly says so.
8. **Do not store sensitive data in AsyncStorage.**
9. **Do not use Supabase `service_role` key in mobile app code.** Anon/publishable key only.
10. **Do not show paywall in onboarding.**

## Output Format (Every Task)

Every implementation task must include:

1. **Plan** — what will be done and why
2. **Files to change** — explicit list
3. **Code patch / file contents** — the actual implementation
4. **Why this matches docs** — reference design doc section
5. **Tests added/updated** — what's tested
6. **Manual QA checklist** — verification steps
7. **Risks / follow-ups** — anything deferred or uncertain

## BLOCKER Behavior

If docs are unclear or conflicting:
- Output `BLOCKER`
- Name the missing function/API
- Quote conflicting sources
- Propose 2 safe options
- **Do not guess.**

## Storage Rules

- All local storage access goes through `src/core/storage/storage.ts`
- No direct `AsyncStorage` imports outside the storage wrapper
- No secrets in AsyncStorage — use `expo-secure-store` for sensitive data

## Analytics Rules

- All event names must be defined in `src/core/analytics/events.ts`
- No ad hoc event strings in feature code
- Analytics no-ops if user has opted out
- Supabase transport is insert-only, anon key only

## Premium Rules

- Premium state comes from RevenueCat via `src/core/revenuecat/`
- Feature gating uses centralized helpers in `src/features/premium/gating.ts`
- Trial = premium-active for gating purposes
- Never gate Apple API access behind premium

## Copy Rules

- All user-facing science claims must be approved in `docs/copy-claims-register.md`
- Tone: calm, grounding, warm, respectful, confident
- Never: "addict" framing, guilt, fake neuro claims, manipulative urgency
