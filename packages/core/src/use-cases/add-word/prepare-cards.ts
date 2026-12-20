import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import type { Sense } from "#domain/analysis/sense.schema.ts";
import type { LookupInput } from "#domain/input/lookup-input.schema.ts";
import { lemmaLanguage } from "#domain/profile/lemma-language.ts";
import type { Profile } from "#domain/profile/profile.schema.ts";
import type { Reading } from "#domain/pronunciation/reading.types.ts";
import { primaryLanguage } from "#domain/shared/primary-language.ts";
import type { Result } from "#domain/shared/result.ts";
import { err, ok } from "#domain/shared/result.ts";
import { analyzeInput } from "#use-cases/analyze-input/analyze-input.ts";
import type { AnalyzedInput } from "#use-cases/analyze-input/analyze-input.types.ts";
import { findReadings } from "#use-cases/find-readings/find-readings.ts";
import type { AddWordDeps, AddWordError } from "./add-word.types.ts";

/** Enough for a sentence with a typo: fix it, choose phrases, analyze each phrase. */
const MAX_ROUNDS = 3;

type Deps = Omit<AddWordDeps, "openDeck" | "progress"> & Required<Pick<AddWordDeps, "progress">>;

/** A note that is not in the deck yet. */
interface Card extends AnalyzedInput {
  /** Only with the meanings of this card. */
  readonly analysis: Analysis;
  /** `undefined` if nobody looked for the pronunciation. */
  readonly reading: Reading<Sense> | undefined;
}

/**
 * Asks the AI until it is clear what to learn, with the help of the user.
 * Gives a card for each chosen phrase and each of its chosen pronunciations.
 */
export async function prepareCards(
  input: LookupInput,
  deps: Deps,
  roundsLeft = MAX_ROUNDS,
): Promise<Result<readonly Card[], AddWordError>> {
  const { profile, llm, prompt, user, progress } = deps;
  const { text } = input;
  if (roundsLeft === 0) {
    return err({ code: "unclear", text });
  }
  const answer = await progress({ kind: "analyzing", text }, () =>
    analyzeInput(input, profile, { llm, prompt }),
  );
  if (!answer.ok) {
    return err({ code: "analyze", cause: answer.error });
  }

  const { analysis } = answer.value;
  if (analysis.status === "not_found") {
    return err({ code: "not_found", text });
  }
  if (!isKnownLanguage(analysis, profile)) {
    return err({ code: "wrong_language", detected: analysis.detectedLanguage });
  }
  if (analysis.status === "ok") {
    return splitByReading(answer.value, deps);
  }

  const clarified = await clarify(analysis, input, user);
  if (!clarified.ok) {
    return clarified;
  }
  const cards: Card[] = [];
  for (const next of clarified.value) {
    const prepared = await prepareCards(next, deps, roundsLeft - 1);
    if (!prepared.ok) {
      return prepared;
    }
    cards.push(...prepared.value);
  }
  return ok(cards);
}

async function clarify(
  { correctedSpelling, clarification }: Analysis,
  input: LookupInput,
  user: AddWordDeps["user"],
): Promise<Result<readonly LookupInput[], AddWordError>> {
  if (correctedSpelling) {
    const accepted = await user.confirmSpelling(correctedSpelling);
    return accepted.ok ? ok([{ ...input, text: correctedSpelling }]) : accepted;
  }

  if (!clarification || clarification.options.length === 0) {
    return err({ code: "unclear", text: input.text });
  }
  const chosen = await user.chooseOptions(clarification.question, clarification.options);
  if (!chosen.ok) {
    return chosen;
  }
  const context = input.context ?? input.text;
  return ok(chosen.value.map((text) => ({ ...input, text, context })));
}

/** Without readings nobody looked for the sound, so all meanings go on one card. */
async function splitByReading(
  { analysis, input }: AnalyzedInput,
  { profile, pronunciation, user, progress }: Deps,
): Promise<Result<readonly Card[], AddWordError>> {
  const { lemma } = analysis;
  const language = lemmaLanguage(analysis, profile.nativeLang, profile);
  const readings = await progress({ kind: "looking_up", lemma }, () =>
    findReadings(analysis, language, pronunciation),
  );
  if (!readings) {
    return ok([{ analysis, input, reading: undefined }]);
  }
  const chosen = readings.length < 2 ? ok(readings) : await user.chooseReadings(lemma, readings);
  return chosen.ok
    ? ok(
        chosen.value.map((reading) => ({
          analysis: { ...analysis, senses: [...reading.senses] },
          input,
          reading,
        })),
      )
    : chosen;
}

function isKnownLanguage({ detectedLanguage }: Analysis, { nativeLang, learningLangs }: Profile) {
  const known = [nativeLang, ...learningLangs].map(primaryLanguage);
  return known.includes(primaryLanguage(detectedLanguage));
}
