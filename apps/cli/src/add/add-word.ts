import type { LookupInput } from "@w2d/core";
import { err, findReadings, lemmaLanguage, loadReading, ok } from "@w2d/core";
import type { AddedNote, AddWordDeps, AddWordResult } from "./add-word.types.ts";
import { chooseReadings } from "./choose-readings.ts";
import { describeDeckError } from "./describe-deck-error.ts";
import { formatSenses } from "./describe-duplicate.ts";
import { resolveAnalysis } from "./resolve-analysis.ts";
import { saveNote } from "./save-note.ts";

/** Adds one note for each pronunciation that the user wants. */
export async function addWord(
  typed: LookupInput,
  { profile, llm, pronunciation: deps, terminal, openDeck }: AddWordDeps,
): Promise<AddWordResult> {
  const deck = await openDeck();
  if (!deck.ok) {
    return err(describeDeckError(deck.error));
  }

  const resolved = await resolveAnalysis(typed, profile, llm, terminal);
  if (!resolved.ok) {
    return resolved;
  }
  const { analysis, input } = resolved.value;

  const withProgress = <T>(task: () => Promise<T>) =>
    terminal.withProgress(`Looking up "${analysis.lemma}"`, task);
  const language = lemmaLanguage(analysis, profile.nativeLang, profile);
  const readings = await withProgress(() => findReadings(analysis, language, deps));
  const chosen = await chooseReadings(analysis.lemma, readings ?? [], terminal);
  if (!chosen.ok) {
    return chosen;
  }

  const notes: AddedNote[] = [];
  for (const reading of readings ? chosen.value : [undefined]) {
    const part = { ...analysis, senses: [...(reading?.senses ?? analysis.senses)] };
    const pronunciation = reading && (await withProgress(() => loadReading(reading, deps.sources)));
    const entry = { analysis: part, input, pronunciation };
    const saved = await saveNote(deck.value, entry, reading, terminal);
    if (saved.ok) {
      const { name } = deck.value;
      const { word, replaced } = saved.value;
      notes.push(ok({ word, analysis: part, pronunciation, deck: name, replaced }));
    } else {
      const { code, message } = saved.error;
      const about = formatSenses(part.senses.map(({ translations }) => translations));
      notes.push(
        err({ code, message: chosen.value.length > 1 ? `${about}: ${message}` : message }),
      );
    }
  }
  return ok(notes);
}
