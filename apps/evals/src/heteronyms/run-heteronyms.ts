import type { LlmProvider, WordSource } from "@w2d/core";
import { findReadings } from "@w2d/core";
import { matchPrompt } from "@w2d/prompts";
import type { HeteronymCase, HeteronymSet } from "./heteronym-set.schema.ts";
import type { HeteronymResult } from "./run-heteronyms.types.ts";

/** Asks the real source and the real AI which pronunciation each meaning has. */
export async function runHeteronyms(
  { style, cases }: HeteronymSet,
  source: WordSource,
  llm: LlmProvider,
  pauseMs: number,
  onResult: (result: HeteronymResult) => void,
): Promise<readonly HeteronymResult[]> {
  const results: HeteronymResult[] = [];
  for (const item of cases) {
    if (results.length > 0) {
      await new Promise((resolve) => {
        setTimeout(resolve, pauseMs);
      });
    }

    const errors: string[] = [];
    let calls = 0;
    const watched: LlmProvider = {
      async generateStructured(request) {
        calls++;
        const answer = await llm.generateStructured(request);
        if (!answer.ok) {
          errors.push(`${answer.error.code}: ${answer.error.message}`);
        }
        return answer;
      },
    };
    const problems = await checkCase(item, {
      sources: [source],
      style,
      matcher: { llm: watched, prompt: matchPrompt },
    });
    const result = { lemma: item.lemma, calls, problems: [...errors, ...problems] };
    results.push(result);
    onResult(result);
  }
  return results;
}

async function checkCase(
  { lemma, language, senses }: HeteronymCase,
  deps: Parameters<typeof findReadings>[2],
): Promise<string[]> {
  const word = {
    lemma,
    entryType: "word" as const,
    senses: senses.map((sense) => ({ ...sense, examples: [] })),
  };
  const readings = (await findReadings(word, language, deps)) ?? [];
  return readings.flatMap(({ senses: matched, transcription }) => {
    const got = transcription.ok ? transcription.value.value : transcription.error;
    return matched.flatMap(({ expect, translations }) =>
      expect.includes(got)
        ? []
        : [`${translations.join(", ")}: expected ${expect.join(" or ")}, got ${got}`],
    );
  });
}
