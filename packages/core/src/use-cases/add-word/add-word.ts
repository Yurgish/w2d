import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import type { Sense } from "#domain/analysis/sense.schema.ts";
import type { LookupInput } from "#domain/input/lookup-input.schema.ts";
import { lemmaLanguage } from "#domain/profile/lemma-language.ts";
import type { Reading } from "#domain/pronunciation/reading.types.ts";
import type { Result } from "#domain/shared/result.ts";
import { err, ok } from "#domain/shared/result.ts";
import { findReadings } from "#use-cases/find-readings/find-readings.ts";
import { loadReading } from "#use-cases/find-readings/load-reading.ts";
import type { AddedNote, AddWordDeps, AddWordError } from "./add-word.types.ts";
import { resolveAnalysis } from "./resolve-analysis.ts";
import { saveNote } from "./save-note.ts";

/** One note: its meanings, and how they sound if anybody looked. */
interface Card {
  readonly senses: readonly Sense[];
  readonly reading: Reading<Sense> | undefined;
}

/**
 * Adds one note for each pronunciation that the user wants.
 * Fails as a whole only before the first note.
 */
export async function addWord(
  typed: LookupInput,
  deps: AddWordDeps,
): Promise<Result<readonly AddedNote[], AddWordError>> {
  const { profile, pronunciation, user, openDeck, progress = run } = deps;
  // Before the AI: no tokens are spent when the deck cannot be opened.
  const deck = await openDeck();
  if (!deck.ok) {
    return err({ code: "deck", cause: deck.error });
  }

  const resolved = await resolveAnalysis(typed, { ...deps, progress });
  if (!resolved.ok) {
    return resolved;
  }
  const { analysis, input } = resolved.value;

  const lookingUp = { kind: "looking_up", lemma: analysis.lemma } as const;
  const language = lemmaLanguage(analysis, profile.nativeLang, profile);
  const readings = await progress(lookingUp, () => findReadings(analysis, language, pronunciation));
  const cards = await chooseCards(analysis, readings, user);
  if (!cards.ok) {
    return cards;
  }

  const notes: AddedNote[] = [];
  for (const { senses, reading } of cards.value) {
    const part: Analysis = { ...analysis, senses: [...senses] };
    const sound =
      reading && (await progress(lookingUp, () => loadReading(reading, pronunciation.sources)));
    const saved = await saveNote(
      deck.value,
      { analysis: part, input, pronunciation: sound },
      reading,
      user,
    );
    notes.push(
      saved.ok
        ? ok({
            word: saved.value.word,
            analysis: part,
            pronunciation: sound,
            deck: deck.value.name,
            replaced: saved.value.replaced,
          })
        : err({ analysis: part, error: saved.error }),
    );
  }
  return ok(notes);
}

/** Without readings nobody looked for the sound, so all meanings go on one note. */
async function chooseCards(
  { lemma, senses }: Analysis,
  readings: readonly Reading<Sense>[] | undefined,
  user: AddWordDeps["user"],
): Promise<Result<readonly Card[], AddWordError>> {
  if (!readings) {
    return ok([{ senses, reading: undefined }]);
  }
  const chosen = readings.length < 2 ? ok(readings) : await user.chooseReadings(lemma, readings);
  return chosen.ok
    ? ok(chosen.value.map((reading) => ({ senses: reading.senses, reading })))
    : chosen;
}

function run<T>(_step: unknown, task: () => Promise<T>): Promise<T> {
  return task();
}
