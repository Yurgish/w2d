import { err } from "@w2d/core";
import { describe, expect, it } from "vitest";
import { stubSecrets } from "#testing/stub-secrets.ts";
import { chooseProvider } from "./choose-provider.ts";

const config = {
  provider: "gemini",
  model: "my-gemini",
  limits: { ollama: { parallel: 2 } },
} as const;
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

  it("takes the limits of the chosen provider", async () => {
    const { store } = stubSecrets({ [GEMINI_KEY]: "saved" });
    expect(await chooseProvider(config, { provider: "ollama" }, {}, store)).toMatchObject({
      value: { limits: { parallel: 2, pauseSeconds: 60 } },
    });
    expect(await chooseProvider(config, {}, {}, store)).toMatchObject({
      value: { limits: { parallel: 3 } },
    });
  });

  it("fails when there is no key", async () => {
    expect(await chooseProvider(config, {}, {}, stubSecrets().store)).toEqual(
      err({ code: "api_key_missing", provider: "gemini" }),
    );
  });

  it("fails when there is no keychain", async () => {
    const reason = { code: "unavailable", message: "no D-Bus" } as const;
    const { store } = stubSecrets({}, reason);
    expect(await chooseProvider(config, {}, {}, store)).toEqual(
      err({ code: "keychain_failed", provider: "gemini", reason }),
    );
  });
});
