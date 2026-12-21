import { describe, expect, it } from "vitest";
import { apiKeyVariable } from "./api-key-variable.ts";
import { resolvePreset } from "./resolve-preset.ts";

describe("resolvePreset", () => {
  it("keeps the chosen model and says that a cloud provider needs a key", () => {
    expect(resolvePreset("gemini", "my-gemini")).toMatchObject({
      options: { model: "my-gemini" },
      needsKey: true,
    });
  });

  it("uses the default model and no key for a local provider", () => {
    expect(resolvePreset("ollama", undefined)).toMatchObject({
      options: { model: "gemma3" },
      needsKey: false,
    });
  });

  it("changes only the given limits of the provider", () => {
    const { limits } = resolvePreset("gemini", undefined, { parallel: 10 });
    expect(limits).toEqual({ ...resolvePreset("gemini", undefined).limits, parallel: 10 });
  });
});

describe("apiKeyVariable", () => {
  it("names the variable after the provider", () => {
    expect(apiKeyVariable("gemini")).toBe("W2D_GEMINI_API_KEY");
  });
});
