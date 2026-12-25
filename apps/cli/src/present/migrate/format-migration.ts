import type { Result } from "@w2d/core";
import type { CommandMessage, CommandOutput } from "#present/command-output.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { listFields, listWords } from "./list-notes.ts";
import type { MigrationCopies, MigrationOutcome, WriteProblem } from "./migration.types.ts";

export function formatMigration(result: Result<MigrationOutcome, CliError>): CommandOutput {
  if (!result.ok) {
    return describeFailure(describeCliError(result.error));
  }
  const messages = describe(result.value);
  return { messages, failed: messages.some(({ kind }) => kind === "error") };
}

function describe(outcome: MigrationOutcome): CommandMessage[] {
  switch (outcome.state) {
    case "no_notes":
      return [
        {
          kind: "success",
          text: `The deck "${outcome.deck}" has no notes of the type "${outcome.noteType}", so there is nothing to update`,
        },
      ];
    case "current":
      return [{ kind: "success", text: "There is nothing to update" }];
    case "updated":
      return [
        {
          kind: "success",
          text: `Updated notes: ${outcome.count}. Their reviews stay as they were`,
        },
        describeCopies(outcome.copies),
      ];
    case "failed":
      return [
        { kind: "error", text: `${describeDiagnosis(outcome.diagnosis)}\nNothing was changed` },
      ];
    case "stopped":
      return [...describeProblem(outcome.problem, "w2d migrate"), describeCopies(outcome.copies)];
    case "undone":
      return describeUndone(outcome);
    case "undo_stopped":
      return describeProblem(outcome.problem, "w2d migrate --undo");
  }
}

function describeProblem(
  { word, done, total, diagnosis }: WriteProblem,
  command: string,
): CommandMessage[] {
  return [
    { kind: "error", text: `Stopped at "${word}": ${describeDiagnosis(diagnosis)}` },
    {
      kind: "info",
      text: `Changed notes: ${done} of ${total}. Run "${command}" again to go on with the rest`,
    },
  ];
}

function describeUndone({
  count,
  changedLater,
  deleted,
}: Extract<MigrationOutcome, { state: "undone" }>): CommandMessage[] {
  const messages: CommandMessage[] = [
    {
      kind: "success",
      text:
        count === 0
          ? "There is nothing to bring back"
          : `Notes with their old texts again: ${count}. Their reviews stay as they were`,
    },
  ];
  if (changedLater.length > 0) {
    messages.push({
      kind: "info",
      text: `These fields were changed after that run, so they stay as they are: ${listFields(changedLater)}`,
    });
  }
  if (deleted.length > 0) {
    messages.push({
      kind: "info",
      text: `These notes are not in Anki any more: ${listWords(deleted)}`,
    });
  }
  return messages;
}

function describeCopies({ notes, deck }: MigrationCopies): CommandMessage {
  return {
    kind: "info",
    text: `To bring the old texts back, run "w2d migrate --undo". They are in ${notes}\nIf that does not help, there is a copy of the deck: ${deck}\nImport it in Anki 23.10 or newer and set "Update notes" to "Always" ("If newer" brings nothing back). This also replaces the edits you made in these notes after the copy`,
  };
}
