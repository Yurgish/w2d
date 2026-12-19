import type { Deck, DeckEntry, ExistingNote, Reading, Result, Sense } from "@w2d/core";
import { err, hasOtherPronunciation, isNewMeaning, ok } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";
import type { Choice, Terminal } from "#terminal/terminal.types.ts";
import { describeDeckError } from "./describe-deck-error.ts";
import { describeDuplicate, formatSenses } from "./describe-duplicate.ts";

const ADD = "add";
const SKIP = "skip";

export interface SavedWord {
  /** As written on the note, e.g. with an article. */
  readonly word: string;
  /** The content went into a note that was already in the deck. */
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
  terminal: Terminal,
): Promise<Result<SavedWord, CliError>> {
  const added = await deck.add(entry);
  if (added.ok) {
    return ok({ word: added.value.word, replaced: false });
  }
  if (added.error.code !== "duplicate") {
    return err(describeDeckError(added.error));
  }

  const found = await deck.findSame(entry);
  if (!found.ok) {
    return err(describeDeckError(found.error));
  }
  const existing = found.value.filter((old) => !reading || !hasOtherPronunciation(old, reading));
  if (existing.length === 0 && found.value.length > 0) {
    return addSeparately(deck, entry);
  }

  const word = found.value[0]?.word ?? entry.analysis.lemma;
  terminal.warn(describeDuplicate(word, entry.analysis, existing));
  const choice = await terminal.select(
    "What to do with the new one?",
    listChoices(existing),
    isNewMeaning(entry.analysis, existing) ? ADD : SKIP,
  );
  if (!choice.ok) {
    return choice;
  }
  if (choice.value === SKIP) {
    return err({ code: "cancelled", message: "Nothing was changed" });
  }

  const old = existing.find(({ id }) => String(id) === choice.value);
  if (!old) {
    return addSeparately(deck, entry);
  }
  const replaced = await deck.replace(old, entry);
  return replaced.ok
    ? ok({ word: replaced.value.word, replaced: true })
    : err(describeDeckError(replaced.error));
}

async function addSeparately(deck: Deck, entry: DeckEntry): Promise<Result<SavedWord, CliError>> {
  const added = await deck.add(entry, { allowDuplicate: true });
  return added.ok
    ? ok({ word: added.value.word, replaced: false })
    : err(describeDeckError(added.error));
}

function listChoices(existing: readonly ExistingNote[]): Choice[] {
  return [
    { value: ADD, label: "Add as a separate note" },
    ...existing.map(({ id, senses }) => ({
      value: String(id),
      label: `Replace the old note, keep its review history${existing.length > 1 ? `: ${formatSenses(senses)}` : ""}`,
    })),
    { value: SKIP, label: "Do nothing" },
  ];
}
