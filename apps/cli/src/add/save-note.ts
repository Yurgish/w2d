import type { AnkiDeck, ExistingNote, NoteDraft } from "@w2d/anki";
import { hasOtherPronunciation, isNewMeaning } from "@w2d/anki";
import type { Analysis, Reading, Result, Sense } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { describeAnkiError } from "../anki/describe-anki-error.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Choice, Terminal } from "../terminal/terminal.types.ts";
import { describeDuplicate, formatSenses } from "./describe-duplicate.ts";

const ADD = "add";
const SKIP = "skip";

/**
 * If the word is already in the deck, the user decides what to do with the old note.
 * The same spelling with another sound is another word, so there is nothing to ask.
 */
export async function saveNote(
  deck: AnkiDeck,
  note: NoteDraft,
  analysis: Analysis,
  reading: Reading<Sense> | undefined,
  terminal: Terminal,
): Promise<Result<"added" | "replaced", CliError>> {
  const added = await deck.addNote(note);
  if (added.ok) {
    return ok("added");
  }
  if (added.error.code !== "duplicate") {
    return err(describeAnkiError(added.error));
  }

  const found = await deck.findSameWord(note);
  if (!found.ok) {
    return err(describeAnkiError(found.error));
  }
  const existing = found.value.filter((old) => !reading || !hasOtherPronunciation(old, reading));
  if (existing.length === 0 && found.value.length > 0) {
    const separate = await deck.addNote(note, { allowDuplicate: true });
    return separate.ok ? ok("added") : err(describeAnkiError(separate.error));
  }

  terminal.warn(describeDuplicate(note.word, analysis, existing));
  const choice = await terminal.select(
    "What to do with the new one?",
    listChoices(existing),
    isNewMeaning(analysis, existing) ? ADD : SKIP,
  );
  if (!choice.ok) {
    return choice;
  }
  if (choice.value === SKIP) {
    return err({ code: "cancelled", message: "Nothing was changed" });
  }

  const old = existing.find(({ id }) => String(id) === choice.value);
  const saved = await (old
    ? deck.replaceNote(old, note)
    : deck.addNote(note, { allowDuplicate: true }));
  return saved.ok ? ok(old ? "replaced" : "added") : err(describeAnkiError(saved.error));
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
