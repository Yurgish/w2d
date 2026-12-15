import { describe, expect, it } from "vitest";
import { chooseProvider } from "./choose-provider.ts";

const config = { provider: "gemini", model: "my-gemini" } as const;
const env = { W2D_GEMINI_API_KEY: "secret" };

describe("chooseProvider", () => {
  it("uses the config file and the key from the environment", () => {
    expect(chooseProvider(config, {}, env)).toMatchObject({
      value: { options: { model: "my-gemini" }, apiKey: "secret" },
    });
  });

  it("prefers the overrides", () => {
    expect(chooseProvider(config, { model: "other" }, env)).toMatchObject({
      value: { options: { model: "other" } },
    });
  });

  it("does not use the model of another provider", () => {
    expect(chooseProvider(config, { provider: "ollama" }, {})).toMatchObject({
      value: { options: { model: "gemma3" } },
    });
  });

  it("reports a missing key as a settings error", () => {
    expect(chooseProvider(config, {}, {})).toMatchObject({ error: { code: "config" } });
  });
});
