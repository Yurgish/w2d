import type {
  DuplicateDecision,
  ExistingNote,
  Reading,
  Refusal,
  Result,
  Sense,
  UserChoice,
} from "@w2d/core";
import { err, ok } from "@w2d/core";
import { describeDuplicate } from "#present/describe-duplicate.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { formatSenses, formatTranslations } from "#present/format-senses.ts";
import type { Choice, Terminal, TerminalError } from "./terminal.types.ts";

const ADD = "add";
const SKIP = "skip";

/** Asks the questions of adding a word in the terminal. */
export function terminalChoice(terminal: Terminal): UserChoice {
  return {
    async confirmSpelling(corrected) {
      return asRefusal(await terminal.confirm(`Did you mean "${corrected}"?`));
    },

    // The AI asks in the native language of the user, but the program speaks English.
    async chooseOptions(_question, options) {
      const choices = options.map((option) => ({ value: option, label: option }));
      return asRefusal(await terminal.selectMany("Which words or phrases to learn?", choices, []));
    },

    async chooseReadings(lemma, readings) {
      const chosen = await terminal.selectMany(
        `"${lemma}" has several pronunciations. Which cards to add?`,
        readings.map((reading, index) => ({
          value: String(index),
          label: describeReading(reading),
        })),
        ["0"],
      );
      return chosen.ok
        ? ok(readings.filter((_, index) => chosen.value.includes(String(index))))
        : asRefusal(chosen);
    },

    async decideDuplicate(entry, existing, suggested) {
      const word = existing[0]?.word ?? entry.analysis.lemma;
      terminal.warn(describeDuplicate(word, entry.analysis, existing));
      const choice = await terminal.select(
        "What to do with the new one?",
        listChoices(existing),
        suggested === "add" ? ADD : SKIP,
      );
      return choice.ok ? ok(toDecision(choice.value, existing)) : asRefusal(choice);
    },
  };
}

function toDecision(value: string, existing: readonly ExistingNote[]): DuplicateDecision {
  if (value === SKIP) {
    return { kind: "skip" };
  }
  const note = existing.find(({ id }) => String(id) === value);
  return note ? { kind: "replace", note } : { kind: "add" };
}

function listChoices(existing: readonly ExistingNote[]): Choice[] {
  const replace = "Replace the old note, keep its review history";
  const replacements = existing.map(({ id, senses }) => ({
    value: String(id),
    label: existing.length > 1 ? `${replace}: ${formatTranslations(senses)}` : replace,
  }));
  return [
    { value: ADD, label: "Add as a separate note" },
    ...replacements,
    { value: SKIP, label: "Do nothing" },
  ];
}

function describeReading({ senses, transcription }: Reading<Sense>): string {
  const partsOfSpeech = new Set(senses.map(({ partOfSpeech }) => partOfSpeech));
  return [
    transcription.ok ? transcription.value.value : "",
    [...partsOfSpeech].join(", ").replaceAll("_", " "),
    formatSenses(senses),
  ]
    .filter(Boolean)
    .join("  ");
}

function asRefusal<T>(answer: Result<T, TerminalError>): Result<T, Refusal> {
  if (answer.ok) {
    return answer;
  }
  const code = answer.error.code === "no_terminal" ? "unanswered" : "cancelled";
  return err({ code, message: describeCliError(answer.error) });
}
