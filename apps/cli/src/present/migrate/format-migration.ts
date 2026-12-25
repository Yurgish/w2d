import type { Result } from "@w2d/core";
import type { CommandMessage, CommandOutput } from "#present/command-output.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { MigrationCopies, MigrationOutcome } from "./migration.types.ts";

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
      return [
        {
          kind: "error",
          text: `Stopped at "${outcome.word}": ${describeDiagnosis(outcome.diagnosis)}`,
        },
        {
          kind: "info",
          text: `Updated notes: ${outcome.updated} of ${outcome.total}. Run "w2d migrate" again to update the rest`,
        },
        describeCopies(outcome.copies),
      ];
  }
}

function describeCopies({ notes, deck }: MigrationCopies): CommandMessage {
  return {
    kind: "info",
    text: `The old texts: ${notes}\nA copy of the deck: ${deck}\nTo get the deck back, import the copy in Anki and choose to update notes "Always": with "If newer" nothing comes back`,
  };
}
