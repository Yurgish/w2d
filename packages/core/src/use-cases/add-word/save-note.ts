import type { Sense } from "#domain/analysis/sense.schema.ts";
import type { DeckEntry, SavedNote } from "#domain/deck/deck-entry.types.ts";
import { hasOtherPronunciation } from "#domain/deck/has-other-pronunciation.ts";
import { isNewMeaning } from "#domain/deck/is-new-meaning.ts";
import type { Reading } from "#domain/pronunciation/reading.types.ts";
import type { Result } from "#domain/shared/result.ts";
import { err, ok } from "#domain/shared/result.ts";
import type { Deck } from "#ports/deck.port.ts";
import type { UserChoice } from "#ports/user-choice.port.ts";
import type { NoteError } from "./add-word.types.ts";

export interface SavedEntry extends SavedNote {
  readonly replaced: boolean;
}

/**
 * If the word is already in the deck, the user decides what to do with the old note.
 * The same spelling with another sound is another word, so there is nothing to ask.
 */
export async function saveNote(
  deck: Deck,
  entry: DeckEntry,
  reading: Reading<Sense> | undefined,
  user: UserChoice,
): Promise<Result<SavedEntry, NoteError>> {
  const added = await deck.add(entry);
  if (added.ok || added.error.code !== "duplicate") {
    return asAdded(added);
  }

  const found = await deck.findSame(entry);
  if (!found.ok) {
    return found;
  }
  const existing = found.value.filter((old) => !reading || !hasOtherPronunciation(old, reading));
  if (existing.length === 0 && found.value.length > 0) {
    return asAdded(await deck.add(entry, { allowDuplicate: true }));
  }

  const suggested = isNewMeaning(entry.analysis, existing) ? "add" : "skip";
  const decision = await user.decideDuplicate(entry, existing, suggested);
  if (!decision.ok) {
    return decision;
  }
  switch (decision.value.kind) {
    case "skip":
      return err({ code: "skipped" });
    case "add":
      return asAdded(await deck.add(entry, { allowDuplicate: true }));
    case "replace": {
      const replaced = await deck.replace(decision.value.note, entry);
      return replaced.ok ? ok({ ...replaced.value, replaced: true }) : replaced;
    }
  }
}

function asAdded<E>(added: Result<SavedNote, E>): Result<SavedEntry, E> {
  return added.ok ? ok({ ...added.value, replaced: false }) : added;
}
