import { describe, expect, it } from "vitest";
import { resolvePreset } from "./resolve-preset.ts";

describe("resolvePreset", () => {
  it("takes the key of the provider from the environment", () => {
    expect(resolvePreset("gemini", "my-gemini", { W2D_GEMINI_API_KEY: "secret" })).toMatchObject({
      value: { options: { model: "my-gemini" }, apiKey: "secret" },
    });
  });

  it("uses the default model and no key for a local provider", () => {
    expect(resolvePreset("ollama", undefined, {})).toMatchObject({
      value: { options: { model: "gemma3" }, apiKey: undefined },
    });
  });

  it("names the missing variable", () => {
    const result = resolvePreset("gemini", undefined, {});
    expect(result.ok || result.error.message).toContain("W2D_GEMINI_API_KEY");
  });
});
