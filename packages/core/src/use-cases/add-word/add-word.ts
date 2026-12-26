import type { LookupInput } from "#domain/input/lookup-input.schema.ts";
import type { Result } from "#domain/shared/result.ts";
import { err, ok } from "#domain/shared/result.ts";
import { loadReading } from "#use-cases/find-readings/load-reading.ts";
import type { AddedNote, AddWordDeps, AddWordError } from "./add-word.types.ts";
import { prepareCards } from "./prepare-cards.ts";
import { saveNote } from "./save-note.ts";

/**
 * Adds one note for each phrase and pronunciation that the user wants.
 * Fails as a whole only before the first note.
 */
export async function addWord(
  typed: LookupInput,
  deps: AddWordDeps,
): Promise<Result<readonly AddedNote[], AddWordError>> {
  const { pronunciation, user, image, openDeck, progress = run } = deps;
  // Before the AI: no tokens are spent when the deck cannot be opened.
  const deck = await openDeck();
  if (!deck.ok) {
    return err({ code: "deck", cause: deck.error });
  }

  const cards = await prepareCards(typed, { ...deps, progress });
  if (!cards.ok) {
    return cards;
  }

  const notes: AddedNote[] = [];
  for (const { analysis, input, reading } of cards.value) {
    const sound =
      reading &&
      (await progress({ kind: "looking_up", lemma: analysis.lemma }, () =>
        loadReading(reading, pronunciation),
      ));
    const entry = { analysis, input, pronunciation: sound, image };
    const saved = await saveNote(deck.value, entry, reading, user);
    notes.push(
      saved.ok
        ? ok({
            word: saved.value.word,
            analysis,
            pronunciation: sound,
            deck: deck.value.name,
            replaced: saved.value.replaced,
          })
        : err({ analysis, error: saved.error }),
    );
  }
  return ok(notes);
}

function run<T>(_step: unknown, task: () => Promise<T>): Promise<T> {
  return task();
}
