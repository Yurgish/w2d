import { describe, expect, it } from "vitest";
import { stubSecrets } from "../secret/stub-secrets.ts";
import { chooseProvider } from "./choose-provider.ts";

const config = { provider: "gemini", model: "my-gemini" } as const;
const GEMINI_KEY = "llm:https://generativelanguage.googleapis.com/v1beta/openai";

describe("chooseProvider", () => {
  it("uses the config file and the key from the keychain", async () => {
    const { store } = stubSecrets({ [GEMINI_KEY]: "saved" });
    expect(await chooseProvider(config, {}, {}, store)).toMatchObject({
      value: { options: { model: "my-gemini" }, apiKey: "saved" },
    });
  });

  it("prefers the key from the environment", async () => {
    const { store } = stubSecrets({ [GEMINI_KEY]: "saved" });
    expect(await chooseProvider(config, {}, { W2D_GEMINI_API_KEY: "env" }, store)).toMatchObject({
      value: { apiKey: "env" },
    });
  });

  it("prefers the overrides", async () => {
    const { store } = stubSecrets({ [GEMINI_KEY]: "saved" });
    expect(await chooseProvider(config, { model: "other" }, {}, store)).toMatchObject({
      value: { options: { model: "other" } },
    });
  });

  it("does not use the model of another provider and needs no key for it", async () => {
    const { store } = stubSecrets();
    expect(await chooseProvider(config, { provider: "ollama" }, {}, store)).toMatchObject({
      value: { options: { model: "gemma3" }, apiKey: undefined },
    });
  });

  it("points to setup when there is no key", async () => {
    const result = await chooseProvider(config, {}, {}, stubSecrets().store);
    expect(result).toMatchObject({ error: { code: "config" } });
    expect(result.ok || result.error.message).toContain("w2d setup");
  });

  it("suggests the environment variable when there is no keychain", async () => {
    const { store } = stubSecrets({}, { code: "unavailable", message: "no D-Bus" });
    const result = await chooseProvider(config, {}, {}, store);
    expect(result.ok || result.error.message).toContain("W2D_GEMINI_API_KEY");
  });
});
