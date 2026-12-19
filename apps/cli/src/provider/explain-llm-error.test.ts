import type { LlmError } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { describe, expect, it, vi } from "vitest";
import type { ChosenProvider } from "./choose-provider.types.ts";
import { explainLlmError } from "./explain-llm-error.ts";

const gemini: ChosenProvider = {
  provider: "gemini",
  options: { baseUrl: "https://example.com/v1", model: "gemini-x" },
  apiKey: "secret",
  keyFrom: "keychain",
};
const ollama: ChosenProvider = {
  provider: "ollama",
  options: { baseUrl: "http://localhost:11434/v1", model: "gemma3" },
  apiKey: undefined,
  keyFrom: undefined,
};
const failure = (code: LlmError["code"]): LlmError => ({ code, message: "details" });
const offline = async () => err(failure("unavailable"));
const offers = (...models: string[]) => vi.fn(async () => ok(models));

describe("explainLlmError", () => {
  it("says where to change a wrong key", async () => {
    const models = offers();
    const saved = await explainLlmError(failure("unauthorized"), gemini, models);
    const fromEnv = { ...gemini, keyFrom: "environment" } as const;

    expect(saved).toContain("w2d setup");
    expect(await explainLlmError(failure("unauthorized"), fromEnv, models)).toContain(
      "W2D_GEMINI_API_KEY",
    );
    expect(models).not.toHaveBeenCalled();
  });

  it("offers to wait when the limit is reached", async () => {
    expect(await explainLlmError(failure("rate_limited"), gemini, offers())).toContain("Wait");
  });

  it.each([
    ["no internet", gemini, offline, "internet connection"],
    ["a local server that is not running", ollama, offline, "Start Ollama"],
    ["a model that does not exist", gemini, offers("gemini-y"), 'no model "gemini-x"'],
    ["a model that is not installed", ollama, offers("qwen3:8b"), "ollama pull gemma3"],
    ["a failure of the provider", ollama, offers("gemma3:latest"), "Try again later"],
  ])("recognizes %s", async (_name, chosen, models, hint) => {
    const message = await explainLlmError(failure("unavailable"), chosen, models);
    expect(message).toContain(hint);
  });
});
