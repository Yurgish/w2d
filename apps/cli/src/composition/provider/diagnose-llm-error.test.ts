import type { LlmError } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { describe, expect, it, vi } from "vitest";
import type { ChosenProvider } from "./choose-provider.types.ts";
import { diagnoseLlmError } from "./diagnose-llm-error.ts";

const limits = { parallel: 1, pauseSeconds: 60, maxPauses: 3 };
const gemini: ChosenProvider = {
  provider: "gemini",
  options: { baseUrl: "https://example.com/v1", model: "gemini-x" },
  limits,
  apiKey: "secret",
  keyFrom: "keychain",
};
const ollama: ChosenProvider = {
  provider: "ollama",
  options: { baseUrl: "http://localhost:11434/v1", model: "gemma3" },
  limits,
  apiKey: undefined,
  keyFrom: undefined,
};
const failure = (code: LlmError["code"]): LlmError => ({ code, message: "details" });
const offline = async () => err(failure("unavailable"));
const offers = (...models: string[]) => vi.fn(async () => ok(models));

describe("diagnoseLlmError", () => {
  it("asks for the models only when the provider is unavailable", async () => {
    const models = offers();
    expect(await diagnoseLlmError(failure("unauthorized"), gemini, models)).toEqual({
      code: "llm_unauthorized",
      provider: "gemini",
      keyFrom: "keychain",
      detail: "details",
    });
    expect(await diagnoseLlmError(failure("rate_limited"), gemini, models)).toMatchObject({
      code: "llm_rate_limited",
    });
    expect(models).not.toHaveBeenCalled();
  });

  it.each([
    ["no internet", gemini, offline, { code: "llm_no_answer", isLocal: false }],
    [
      "a local server that is not running",
      ollama,
      offline,
      { code: "llm_no_answer", isLocal: true },
    ],
    [
      "a model that does not exist",
      gemini,
      offers("gemini-y"),
      { code: "llm_model_missing", model: "gemini-x", isLocal: false },
    ],
    [
      "a model that is not installed",
      ollama,
      offers("qwen3:8b"),
      { code: "llm_model_missing", model: "gemma3", isLocal: true },
    ],
    ["a failure of the provider", ollama, offers("gemma3:latest"), { code: "llm_unavailable" }],
  ])("recognizes %s", async (_name, chosen, models, expected) => {
    const diagnosis = await diagnoseLlmError(failure("unavailable"), chosen, models);
    expect(diagnosis).toMatchObject({ ...expected, detail: "details" });
  });
});
