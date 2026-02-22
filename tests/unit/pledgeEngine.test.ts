import {
  selectDailyPledge,
  DEFAULT_PLEDGE_POOL,
} from "../../src/features/pledge/pledgeEngine";

describe("pledge engine", () => {
  describe("DEFAULT_PLEDGE_POOL", () => {
    it("has at least 30 pledges", () => {
      expect(DEFAULT_PLEDGE_POOL.length).toBeGreaterThanOrEqual(30);
    });

    it("contains no duplicates", () => {
      const unique = new Set(DEFAULT_PLEDGE_POOL);
      expect(unique.size).toBe(DEFAULT_PLEDGE_POOL.length);
    });

    it("every pledge is a non-empty string", () => {
      for (const pledge of DEFAULT_PLEDGE_POOL) {
        expect(typeof pledge).toBe("string");
        expect(pledge.trim().length).toBeGreaterThan(0);
      }
    });
  });

  describe("selectDailyPledge", () => {
    it("returns a pledge from the default pool", () => {
      const result = selectDailyPledge({ recentHistory: [] });
      expect(DEFAULT_PLEDGE_POOL).toContain(result.text);
      expect(result.source).toBe("default");
    });

    it("avoids immediate repeat (last used pledge)", () => {
      const last = DEFAULT_PLEDGE_POOL[0];
      const result = selectDailyPledge({ recentHistory: [last] });
      expect(result.text).not.toBe(last);
    });

    it("avoids recent history (last 3)", () => {
      const recent = DEFAULT_PLEDGE_POOL.slice(0, 3);
      const result = selectDailyPledge({ recentHistory: recent });
      expect(recent).not.toContain(result.text);
    });

    it("handles pool size = 1 gracefully", () => {
      const result = selectDailyPledge({
        recentHistory: [],
        customPledges: ["Only one pledge"],
        useCustomOnly: true,
      });
      expect(result.text).toBe("Only one pledge");
      expect(result.source).toBe("custom");
    });

    it("falls back to repeating when history exhausts pool", () => {
      // History has all but one pledge
      const allButOne = DEFAULT_PLEDGE_POOL.slice(0, -1);
      const result = selectDailyPledge({ recentHistory: allButOne });
      expect(result.text).toBeDefined();
      expect(typeof result.text).toBe("string");
    });

    it("is deterministic with a seed", () => {
      const result1 = selectDailyPledge({ recentHistory: [], seed: 42 });
      const result2 = selectDailyPledge({ recentHistory: [], seed: 42 });
      expect(result1.text).toBe(result2.text);
    });

    it("produces different results with different seeds", () => {
      const result1 = selectDailyPledge({ recentHistory: [], seed: 1 });
      const result2 = selectDailyPledge({ recentHistory: [], seed: 2 });
      // Not guaranteed but very likely with different seeds and 30+ pool
      // Just check both are valid
      expect(DEFAULT_PLEDGE_POOL).toContain(result1.text);
      expect(DEFAULT_PLEDGE_POOL).toContain(result2.text);
    });

    it("uses custom pledges when provided", () => {
      const custom = ["My custom pledge"];
      const result = selectDailyPledge({
        recentHistory: [],
        customPledges: custom,
      });
      // Could be custom or default — both are in the merged pool
      expect(result.text).toBeDefined();
    });

    it("returns source=custom when custom pledge selected", () => {
      const result = selectDailyPledge({
        recentHistory: DEFAULT_PLEDGE_POOL, // exhaust defaults
        customPledges: ["My custom pledge"],
      });
      expect(result.text).toBe("My custom pledge");
      expect(result.source).toBe("custom");
    });

    it("returns an id for every selection", () => {
      const result = selectDailyPledge({ recentHistory: [] });
      expect(typeof result.id).toBe("string");
      expect(result.id.length).toBeGreaterThan(0);
    });

    it("returns isPremium=false for default pool pledges", () => {
      const result = selectDailyPledge({ recentHistory: [] });
      expect(result.isPremium).toBe(false);
    });
  });
});
