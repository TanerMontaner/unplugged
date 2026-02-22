import {
  createAnonymousId,
  createSessionId,
  createFocusSessionId,
  createEventId,
} from "../../src/utils/id";

describe("id utilities", () => {
  it("should create anonymous IDs with correct prefix", () => {
    const id = createAnonymousId();
    expect(id).toMatch(/^anon_/);
    expect(id.length).toBeGreaterThan(10);
  });

  it("should create session IDs with correct prefix", () => {
    const id = createSessionId();
    expect(id).toMatch(/^sess_/);
    expect(id.length).toBeGreaterThan(10);
  });

  it("should create focus session IDs with correct prefix", () => {
    const id = createFocusSessionId();
    expect(id).toMatch(/^focus_/);
    expect(id.length).toBeGreaterThan(10);
  });

  it("should create event IDs with correct prefix", () => {
    const id = createEventId();
    expect(id).toMatch(/^evt_/);
    expect(id.length).toBeGreaterThan(10);
  });

  it("should generate unique IDs", () => {
    const ids = new Set(Array.from({ length: 100 }, () => createAnonymousId()));
    expect(ids.size).toBe(100);
  });

  it("should not contain PII", () => {
    const id = createAnonymousId();
    // Should just be prefix + UUID format characters
    expect(id).toMatch(/^anon_[0-9a-f-]+$/);
  });
});
