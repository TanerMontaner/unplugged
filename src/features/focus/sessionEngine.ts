/**
 * Focus session engine — pure state machine.
 *
 * No storage, no UI, no timers.
 * State transitions: active → paused → active (loop), active/paused → completed/cancelled.
 * Interruptions can be recorded on active or paused sessions.
 */
import type { FocusSession } from "../../types";
import type {
  FocusPreset,
  FocusSessionTransitionResult,
  FocusSessionContext,
  FocusSessionStatusSnapshot,
} from "./contracts";
import { createFocusSessionId } from "../../utils/id";

/** Valid transitions: which statuses allow which actions. */
const VALID_TRANSITIONS: Record<
  FocusSession["status"],
  ReadonlySet<string>
> = {
  active: new Set(["pause", "complete", "cancel", "interrupt"]),
  paused: new Set(["resume", "complete", "cancel", "interrupt"]),
  completed: new Set([]),
  cancelled: new Set([]),
};

function canTransition(
  session: FocusSession,
  action: string,
): boolean {
  return VALID_TRANSITIONS[session.status].has(action);
}

function invalidResult(
  session: FocusSession,
): FocusSessionTransitionResult {
  return { nextSession: session, resultCode: "invalid_transition" };
}

/** Create a new focus session from a preset. */
export function createFocusSession(
  preset: FocusPreset,
  context: FocusSessionContext,
): FocusSessionTransitionResult {
  const session: FocusSession = {
    id: createFocusSessionId(),
    modeId: preset.id,
    startedAtISO: context.currentISO,
    status: "active",
    interruptionsCount: 0,
    targetKind: preset.targetKind,
    targetMinutes: preset.minutes,
  };
  return { nextSession: session, resultCode: "ok" };
}

/** Pause an active session. */
export function pauseFocusSession(
  session: FocusSession,
  _context: FocusSessionContext,
): FocusSessionTransitionResult {
  if (!canTransition(session, "pause")) return invalidResult(session);
  return {
    nextSession: { ...session, status: "paused" },
    resultCode: "ok",
  };
}

/** Resume a paused session. */
export function resumeFocusSession(
  session: FocusSession,
  _context: FocusSessionContext,
): FocusSessionTransitionResult {
  if (!canTransition(session, "resume")) return invalidResult(session);
  return {
    nextSession: { ...session, status: "active" },
    resultCode: "ok",
  };
}

/** Complete an active or paused session. */
export function completeFocusSession(
  session: FocusSession,
  context: FocusSessionContext,
): FocusSessionTransitionResult {
  if (!canTransition(session, "complete"))
    return invalidResult(session);
  return {
    nextSession: {
      ...session,
      status: "completed",
      endedAtISO: context.currentISO,
    },
    resultCode: "ok",
  };
}

/** Cancel an active or paused session. */
export function cancelFocusSession(
  session: FocusSession,
  context: FocusSessionContext,
): FocusSessionTransitionResult {
  if (!canTransition(session, "cancel"))
    return invalidResult(session);
  return {
    nextSession: {
      ...session,
      status: "cancelled",
      endedAtISO: context.currentISO,
    },
    resultCode: "ok",
  };
}

/** Record an interruption on an active or paused session. */
export function recordFocusInterruption(
  session: FocusSession,
  _context: FocusSessionContext,
): FocusSessionTransitionResult {
  if (!canTransition(session, "interrupt"))
    return invalidResult(session);
  return {
    nextSession: {
      ...session,
      interruptionsCount: session.interruptionsCount + 1,
    },
    resultCode: "ok",
  };
}

/** Get a status snapshot for UI display. */
export function getFocusSessionStatus(
  session: FocusSession,
  context: FocusSessionContext,
): FocusSessionStatusSnapshot {
  const endTime =
    session.endedAtISO ?? context.currentISO;
  const elapsedMs =
    new Date(endTime).getTime() - new Date(session.startedAtISO).getTime();
  const elapsedMinutes = Math.max(0, Math.floor(elapsedMs / 60_000));
  const remainingMinutes = Math.max(
    0,
    session.targetMinutes - elapsedMinutes,
  );
  const isExpired = remainingMinutes === 0;

  return { elapsedMinutes, remainingMinutes, isExpired };
}
