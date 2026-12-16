import type { AnkiDeck, AnkiError, NoteDraft } from "@w2d/anki";
import { buildNote, isNewMeaning } from "@w2d/anki";
import type { Analysis, LookupInput, Result } from "@w2d/core";
import { err, findPronunciation, lemmaLanguage, ok } from "@w2d/core";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Terminal } from "../terminal/terminal.types.ts";
import type { AddedWord, AddWordDeps } from "./add-word.types.ts";
import { describeDuplicate } from "./describe-duplicate.ts";
import { resolveAnalysis } from "./resolve-analysis.ts";

export async function addWord(
  typed: LookupInput,
  { profile, noteOptions, llm, pronunciation: deps, terminal, openDeck }: AddWordDeps,
): Promise<Result<AddedWord, CliError>> {
  const deck = await openDeck();
  if (!deck.ok) {
    return err(describeAnkiError(deck.error));
  }

  const resolved = await resolveAnalysis(typed, profile, llm, terminal);
  if (!resolved.ok) {
    return resolved;
  }
  const { analysis, input } = resolved.value;

  const language = lemmaLanguage(analysis, profile.nativeLang, profile);
  const pronunciation = await terminal.withProgress(`Looking up "${analysis.lemma}"`, () =>
    findPronunciation(analysis, language, deps),
  );

  const note = buildNote(analysis, input, profile, noteOptions, pronunciation);
  if (!note.ok) {
    return err({ code: "unclear", message: `No note for "${input.text}"` });
  }

  const added = await saveNote(deck.value, note.value, analysis, terminal);
  return added.ok
    ? ok({ word: note.value.word, analysis, pronunciation, deck: deck.value.name })
    : added;
}

async function saveNote(
  deck: AnkiDeck,
  note: NoteDraft,
  analysis: Analysis,
  terminal: Terminal,
): Promise<Result<unknown, CliError>> {
  const added = await deck.addNote(note);
  if (added.ok) {
    return added;
  }
  if (added.error.code !== "duplicate") {
    return err(describeAnkiError(added.error));
  }

  const existing = await deck.findSameWord(note);
  if (!existing.ok) {
    return err(describeAnkiError(existing.error));
  }
  terminal.warn(describeDuplicate(note.word, analysis, existing.value));
  const accepted = await terminal.confirm(
    "Add one more note?",
    isNewMeaning(analysis, existing.value),
  );
  if (!accepted.ok) {
    return accepted;
  }

  const repeated = await deck.addNote(note, { allowDuplicate: true });
  return repeated.ok ? repeated : err(describeAnkiError(repeated.error));
}

function describeAnkiError({ code, message }: AnkiError): CliError {
  const hints: Partial<Record<AnkiError["code"], string>> = {
    unavailable: "Open Anki and check that the AnkiConnect add-on is installed",
    unauthorized: "Set the AnkiConnect key in the W2D_ANKI_API_KEY environment variable",
  };
  const hint = hints[code];
  return { code: "anki", message: hint ? `${message}\n${hint}` : message };
}
