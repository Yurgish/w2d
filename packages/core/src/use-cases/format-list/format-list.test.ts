import { describe, expect, it, vi } from "vitest";
import type { Profile } from "#domain/profile/profile.schema.ts";
import type { Result } from "#domain/shared/result.ts";
import { err, ok } from "#domain/shared/result.ts";
import type { LlmError, LlmProvider } from "#ports/llm-provider.port.ts";
import type { FormatPrompt, FormatRequest } from "#ports/prompts.port.ts";
import type { FormatAnswer } from "./format-answer.schema.ts";
import { formatList } from "./format-list.ts";

const profile: Profile = { nativeLang: "uk", learningLangs: ["en"] };
const words = (...items: [string, string | null][]): FormatAnswer => ({
  words: items.map(([text, context]) => ({ text, context })),
});

function setup(...answers: Result<unknown, LlmError>[]) {
  const requests: FormatRequest[] = [];
  const prompt: FormatPrompt = {
    build(request) {
      requests.push(request);
      return { system: "system", prompt: request.text };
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
  return { requests, deps: { llm, prompt } };
}

describe("formatList", () => {
  it("gives the words and their sentences, with the languages of the user", async () => {
    const { deps, requests } = setup(
      ok(words(["apple", null], ["give up", "I never give up."], ["груша", null])),
    );
    const result = await formatList(
      "1. apple — яблуко\ngive up: I never give up.\nгруша",
      profile,
      deps,
    );

    expect(result).toEqual(
      ok({
        words: [
          { text: "apple" },
          { text: "give up", context: "I never give up." },
          { text: "груша" },
        ],
        invented: [],
      }),
    );
    expect(requests[0]).toMatchObject({ nativeLang: "uk", learningLangs: ["en"] });
  });

  it("gives a word with the same sentence once", async () => {
    const { deps } = setup(ok(words(["apple", null], ["pear", null], ["apple", null])));
    const result = await formatList("apple, pear, apple", profile, deps);
    expect(result.ok && result.value.words).toEqual([{ text: "apple" }, { text: "pear" }]);
  });

  it("leaves out a word or a sentence that the list does not have", async () => {
    const { deps } = setup(ok(words(["Apple", "An apple a day."], ["banana", null])));
    const result = await formatList("apple, pear", profile, deps);

    expect(result).toEqual(ok({ words: [{ text: "Apple" }], invented: ["banana"] }));
  });

  it("sends a long list in parts and tells how many are done", async () => {
    const lines = Array.from({ length: 150 }, (_, index) => `word${index}`);
    const { deps, requests } = setup(ok(words(["word0", null])), ok(words(["word149", null])));
    const onProgress = vi.fn();
    const result = await formatList(lines.join("\n\n"), profile, { ...deps, onProgress });

    expect(requests.map(({ text }) => text.split("\n").length)).toEqual([100, 50]);
    expect(onProgress.mock.calls).toEqual([
      [1, 2],
      [2, 2],
    ]);
    expect(result.ok && result.value.words).toEqual([{ text: "word0" }, { text: "word149" }]);
  });

  it("stops at the first error of the AI", async () => {
    const lines = Array.from({ length: 150 }, (_, index) => `word${index}`).join("\n");
    const limit = err({ code: "rate_limited" as const, message: "Too many requests" });
    const { deps } = setup(limit);

    expect(await formatList(lines, profile, deps)).toEqual(limit);
  });
});
