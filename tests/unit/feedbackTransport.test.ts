/**
 * Feedback transport tests.
 * Validates submission and empty message rejection.
 */
import { submitFeedback } from "../../src/core/settings/feedback";

// Mock fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

beforeEach(() => {
  mockFetch.mockReset();
});

describe("feedback transport", () => {
  it("submits feedback successfully", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: () => Promise.resolve([]),
    });

    const result = await submitFeedback({
      category: "bug",
      message: "Something is broken",
      supabaseConfig: {
        url: "https://test.supabase.co",
        anonKey: "test-key",
      },
    });

    expect(result.success).toBe(true);
  });

  it("rejects empty message", async () => {
    const result = await submitFeedback({
      category: "bug",
      message: "",
      supabaseConfig: {
        url: "https://test.supabase.co",
        anonKey: "test-key",
      },
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("empty");
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("rejects whitespace-only message", async () => {
    const result = await submitFeedback({
      category: "bug",
      message: "   ",
      supabaseConfig: {
        url: "https://test.supabase.co",
        anonKey: "test-key",
      },
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("empty");
  });

  it("handles network failure gracefully", async () => {
    mockFetch.mockRejectedValueOnce(new Error("Offline"));

    const result = await submitFeedback({
      category: "feature",
      message: "I want dark mode",
      supabaseConfig: {
        url: "https://test.supabase.co",
        anonKey: "test-key",
      },
    });

    expect(result.success).toBe(false);
    expect(result.error).toBe("Offline");
  });

  it("sends to feedback table via POST", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: () => Promise.resolve([]),
    });

    await submitFeedback({
      category: "bug",
      message: "Test feedback",
      supabaseConfig: {
        url: "https://test.supabase.co",
        anonKey: "test-key",
      },
    });

    const fetchCall = mockFetch.mock.calls[0];
    expect(fetchCall[0]).toContain("/rest/v1/feedback");
    expect(fetchCall[1].method).toBe("POST");
  });
});
