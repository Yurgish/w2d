import type { AnkiDeck, ExistingNote, NoteDraft } from "@w2d/anki";
import { isNewMeaning } from "@w2d/anki";
import type { Analysis, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Choice, Terminal } from "../terminal/terminal.types.ts";
import { describeAnkiError } from "./describe-anki-error.ts";
import { describeDuplicate, formatSenses } from "./describe-duplicate.ts";

const ADD = "add";
const SKIP = "skip";

/** If the word is already in the deck, the user decides what to do with the old note. */
export async function saveNote(
  deck: AnkiDeck,
  note: NoteDraft,
  analysis: Analysis,
  terminal: Terminal,
): Promise<Result<"added" | "replaced", CliError>> {
  const added = await deck.addNote(note);
  if (added.ok) {
    return ok("added");
  }
  if (added.error.code !== "duplicate") {
    return err(describeAnkiError(added.error));
  }

  const existing = await deck.findSameWord(note);
  if (!existing.ok) {
    return err(describeAnkiError(existing.error));
  }
  terminal.warn(describeDuplicate(note.word, analysis, existing.value));
  const choice = await terminal.select(
    "What to do with the new one?",
    listChoices(existing.value),
    isNewMeaning(analysis, existing.value) ? ADD : SKIP,
  );
  if (!choice.ok) {
    return choice;
  }
  if (choice.value === SKIP) {
    return err({ code: "cancelled", message: "Nothing was changed" });
  }

  const old = existing.value.find(({ id }) => String(id) === choice.value);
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
