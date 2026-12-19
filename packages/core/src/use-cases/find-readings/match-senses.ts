import type { SenseToPronounce } from "#domain/pronunciation/reading.types.ts";
import type { MatchRequest } from "#ports/prompts.port.ts";
import { askStructured } from "#use-cases/shared/ask-structured.ts";
import type { MatchDeps, Variants } from "./match-senses.types.ts";
import { PronunciationMatch } from "./pronunciation-match.schema.ts";

/**
 * Returns an index in `variants` for each sense. Asks the AI only about those
 * that the part of speech does not decide. `undefined` if some sense has no sure answer:
 * a wrong pronunciation is worse than none.
 */
export async function matchSenses(
  word: { readonly lemma: string; readonly language: string },
  senses: readonly SenseToPronounce[],
  variants: Variants,
  deps: MatchDeps | undefined,
): Promise<readonly number[] | undefined> {
  const decided = senses.map((sense) => matchByPartOfSpeech(sense, variants));
  if (decided.every((index) => index !== undefined)) {
    return decided;
  }
  if (!deps) {
    return undefined;
  }

  const request = buildRequest(word, senses, variants, decided);
  const answer = await askStructured(deps.llm, PronunciationMatch, (problem) =>
    deps.prompt.build(request, problem),
  );
  if (!answer.ok) {
    return undefined;
  }
  const { matches } = answer.value;
  const all = decided.map((index, position) => {
    const match = matches.find(({ sense }) => sense === position + 1);
    return index ?? (match?.pronunciation ?? 0) - 1;
  });
  return all.every((index) => variants[index] !== undefined) ? all : undefined;
}

function matchByPartOfSpeech(
  { partOfSpeech }: SenseToPronounce,
  variants: Variants,
): number | undefined {
  const fitting = variants.flatMap((variant, index) =>
    variant.some(({ partsOfSpeech }) => partsOfSpeech.includes(partOfSpeech)) ? [index] : [],
  );
  return fitting.length === 1 ? fitting[0] : undefined;
}

function buildRequest(
  { lemma, language }: { readonly lemma: string; readonly language: string },
  senses: readonly SenseToPronounce[],
  variants: Variants,
  decided: readonly (number | undefined)[],
): MatchRequest {
  return {
    lemma,
    language,
    senses: senses.flatMap(({ partOfSpeech, translations, definition, examples }, index) =>
      decided[index] === undefined
        ? [
            {
              number: index + 1,
              partOfSpeech,
              translations,
              definition,
              example: examples[0]?.text,
            },
          ]
        : [],
    ),
    pronunciations: variants.map((variant, index) => ({
      number: index + 1,
      partsOfSpeech: [...new Set(variant.flatMap(({ partsOfSpeech }) => partsOfSpeech))],
      transcriptions: variant.flatMap(({ transcriptions }) =>
        transcriptions.map(({ ipa, accent }) => (accent ? `${ipa} (${accent.label})` : ipa)),
      ),
      recordings: variant.flatMap(({ recordings }) => recordings.map(({ id }) => id)),
    })),
  };
}
