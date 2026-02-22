/**
 * Pledge engine — daily pledge message selection.
 *
 * Pure functions only. No storage, no UI.
 * Supports deterministic seeded selection for testing.
 * Extension point for custom premium pledges.
 */
import { DEFAULT_PLEDGE_POOL as POOL } from "../../core/constants/pledges";
import type { PledgeSelection } from "./contracts";

export { DEFAULT_PLEDGE_POOL } from "../../core/constants/pledges";

type SelectOptions = {
  /** Recently shown pledges (most recent first). Used to avoid repeats. */
  recentHistory: readonly string[];
  /** Optional custom pledges to merge into pool (premium feature). */
  customPledges?: string[];
  /** If true, only use custom pledges (ignore default pool). */
  useCustomOnly?: boolean;
  /** Optional seed for deterministic selection (testing). */
  seed?: number;
};

/**
 * Simple seeded pseudo-random number generator (mulberry32).
 * Returns a function that produces values in [0, 1).
 */
function seededRandom(seed: number): () => number {
  let t = seed + 0x6d2b79f5;
  return () => {
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Select a daily pledge, avoiding recent history.
 */
export function selectDailyPledge(options: SelectOptions): PledgeSelection {
  const { recentHistory, customPledges, useCustomOnly, seed } = options;

  // Build the effective pool
  const pool: { text: string; isCustom: boolean }[] = [];

  if (!useCustomOnly) {
    for (const text of POOL) {
      pool.push({ text, isCustom: false });
    }
  }

  if (customPledges) {
    for (const text of customPledges) {
      pool.push({ text, isCustom: true });
    }
  }

  // Filter out recent history
  const recentSet = new Set(recentHistory);
  let candidates = pool.filter((p) => !recentSet.has(p.text));

  // If all filtered out, fall back to full pool (allow repeats)
  if (candidates.length === 0) {
    candidates = pool;
  }

  // Select using seed or Math.random
  const rand = seed !== undefined ? seededRandom(seed) : Math.random;
  const randomValue = typeof rand === "function" && seed !== undefined ? rand() : Math.random();
  const index = Math.floor(randomValue * candidates.length);
  const selected = candidates[index];

  return {
    text: selected.text,
    source: selected.isCustom ? "custom" : "default",
    id: generatePledgeId(selected.text),
    isPremium: selected.isCustom,
  };
}

/**
 * Generate a stable ID for a pledge text.
 * Uses a simple hash — not cryptographic, just for dedup/tracking.
 */
function generatePledgeId(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash + char) | 0;
  }
  return `pledge_${Math.abs(hash).toString(36)}`;
}
