import {
  resolveHomePromptSlot,
} from "../../src/features/progressiveSetup/homePromptSlot";
import type { ProgressiveSetupPrompt } from "../../src/features/progressiveSetup/contracts";

function makePrompt(overrides: Partial<ProgressiveSetupPrompt> = {}): ProgressiveSetupPrompt {
  return {
    id: "test_prompt",
    type: "reminder_setup",
    priority: 10,
    title: "Test prompt",
    body: "Test body",
    ctaLabel: "Test CTA",
    premiumRelated: false,
    snoozable: true,
    dismissible: true,
    ...overrides,
  };
}

describe("resolveHomePromptSlot", () => {
  it("returns retro prompt when both retro and progressive exist", () => {
    const result = resolveHomePromptSlot({
      retroPromptAvailable: true,
      progressivePrompt: makePrompt(),
    });
    expect(result.type).toBe("retro");
    expect(result.progressivePrompt).toBeNull();
  });

  it("returns progressive prompt when no retro prompt exists", () => {
    const prompt = makePrompt({ id: "reminder_setup" });
    const result = resolveHomePromptSlot({
      retroPromptAvailable: false,
      progressivePrompt: prompt,
    });
    expect(result.type).toBe("progressive");
    expect(result.progressivePrompt).toEqual(prompt);
  });

  it("returns none when neither retro nor progressive exists", () => {
    const result = resolveHomePromptSlot({
      retroPromptAvailable: false,
      progressivePrompt: null,
    });
    expect(result.type).toBe("none");
    expect(result.progressivePrompt).toBeNull();
  });

  it("returns retro even when progressive is null", () => {
    const result = resolveHomePromptSlot({
      retroPromptAvailable: true,
      progressivePrompt: null,
    });
    expect(result.type).toBe("retro");
    expect(result.progressivePrompt).toBeNull();
  });

  it("progressive prompt preserves all fields", () => {
    const prompt = makePrompt({
      id: "widget_intro",
      title: "Keep Vela visible",
      premiumRelated: true,
    });
    const result = resolveHomePromptSlot({
      retroPromptAvailable: false,
      progressivePrompt: prompt,
    });
    expect(result.progressivePrompt?.id).toBe("widget_intro");
    expect(result.progressivePrompt?.premiumRelated).toBe(true);
  });
});
