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
import type { CliError } from "#shared/cli-error.types.ts";
import type { Choice, Terminal } from "#terminal/terminal.types.ts";
import { describeDuplicate, formatSenses } from "./describe-duplicate.ts";

const ADD = "add";
const SKIP = "skip";

/** Asks the questions of adding a word in the terminal. */
export function terminalChoice(terminal: Terminal): UserChoice {
  return {
    async confirmSpelling(corrected) {
      return asRefusal(await terminal.confirm(`Did you mean "${corrected}"?`));
    },

    async chooseOption(question, options) {
      const choices = options.map((option) => ({ value: option, label: option }));
      return asRefusal(await terminal.select(question, choices));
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
  return [
    { value: ADD, label: "Add as a separate note" },
    ...existing.map(({ id, senses }) => ({
      value: String(id),
      label: `Replace the old note, keep its review history${existing.length > 1 ? `: ${formatSenses(senses)}` : ""}`,
    })),
    { value: SKIP, label: "Do nothing" },
  ];
}

function describeReading({ senses, transcription }: Reading<Sense>): string {
  const partsOfSpeech = new Set(senses.map(({ partOfSpeech }) => partOfSpeech));
  return [
    transcription.ok ? transcription.value.value : "",
    [...partsOfSpeech].join(", ").replaceAll("_", " "),
    formatSenses(senses.map(({ translations }) => translations)),
  ]
    .filter(Boolean)
    .join("  ");
}

/** A terminal question fails only when it was cancelled or there is nobody to ask. */
function asRefusal<T>(answer: Result<T, CliError>): Result<T, Refusal> {
  if (answer.ok) {
    return answer;
  }
  const { code, message } = answer.error;
  return err({ code: code === "no_terminal" ? "unanswered" : "cancelled", message });
}
