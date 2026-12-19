import { describe, expect, it } from "vitest";
import bank from "#domain/analysis/fixtures/bank-context.json" with { type: "json" };
import type { Profile } from "#domain/profile/profile.schema.ts";
import type { Result } from "#domain/shared/result.ts";
import { err, ok } from "#domain/shared/result.ts";
import type { LlmError, LlmProvider } from "#ports/llm-provider.port.ts";
import type { AnalyzePrompt, AnalyzeRequest } from "#ports/prompts.port.ts";
import { analyzeInput } from "./analyze-input.ts";

const profile: Profile = { nativeLang: "uk", learningLangs: ["en", "de"] };
const analyzed = ok({ analysis: bank, input: { text: "bank" } });
const invalid = { ...bank, senses: [] };

function setup(...answers: Result<unknown, LlmError>[]) {
  const calls: { request: AnalyzeRequest; problem: string | undefined }[] = [];
  const prompt: AnalyzePrompt = {
    build(request, problem) {
      calls.push({ request, problem });
      return { system: "system", prompt: "prompt" };
    },
  };
  const llm: LlmProvider = {
    async generateStructured() {
      const answer = answers.shift();
      if (answer === undefined) {
        throw new Error("Unexpected extra call to the provider");
      }
      return answer;
    },
  };
  return { calls, deps: { llm, prompt } };
}

describe("analyzeInput", () => {
  it("returns a valid answer after one call", async () => {
    const { calls, deps } = setup(ok(bank));

    expect(await analyzeInput({ text: "bank" }, profile, deps)).toEqual(analyzed);
    expect(calls).toHaveLength(1);
  });

  it("builds the prompt from the cleaned input and the profile", async () => {
    const { calls, deps } = setup(ok(bank));
    const input = { text: " «bank», ", context: "We sat on the river bank." };
    expect(await analyzeInput(input, profile, deps)).toMatchObject({
      value: { input: { text: "bank", context: "We sat on the river bank." } },
    });

    expect(calls[0]).toEqual({
      request: {
        text: "bank",
        context: "We sat on the river bank.",
        nativeLang: "uk",
        learningLangs: ["en", "de"],
      },
      problem: undefined,
    });
  });

  it("translates into targetLang when it is given", async () => {
    const { calls, deps } = setup(ok(bank));
    await analyzeInput({ text: "bank", targetLang: "pl" }, profile, deps);

    expect(calls[0]?.request.nativeLang).toBe("pl");
  });

  it("does not call the provider for empty input", async () => {
    const { calls, deps } = setup();

    expect(await analyzeInput({ text: " ... " }, profile, deps)).toEqual(
      err({ code: "empty_input" }),
    );
    expect(calls).toHaveLength(0);
  });

  it("retries an answer that breaks the schema and describes the problem", async () => {
    const { calls, deps } = setup(ok(invalid), ok(bank));

    expect(await analyzeInput({ text: "bank" }, profile, deps)).toEqual(analyzed);
    expect(calls[1]?.problem).toContain("senses");
  });

  it("retries an answer that is not JSON", async () => {
    const { calls, deps } = setup(err({ code: "invalid_response", message: "Not JSON" }), ok(bank));

    expect(await analyzeInput({ text: "bank" }, profile, deps)).toEqual(analyzed);
    expect(calls[1]?.problem).toBe("Not JSON");
  });

  it("gives up after the second bad answer", async () => {
    const { calls, deps } = setup(ok(invalid), ok(invalid));
    const result = await analyzeInput({ text: "bank" }, profile, deps);

    expect(result).toMatchObject({ ok: false, error: { code: "wrong_answer" } });
    expect(calls).toHaveLength(2);
  });

  it.each(["unauthorized", "rate_limited", "unavailable"] as const)(
    "returns %s without a retry",
    async (code) => {
      const failure = err({ code, message: "Failed" });
      const { calls, deps } = setup(failure);

      expect(await analyzeInput({ text: "bank" }, profile, deps)).toEqual(failure);
      expect(calls).toHaveLength(1);
    },
  );
});
