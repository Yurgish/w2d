import type { Result } from "@w2d/core";
import type { SourceName } from "#adapters/config-file/pronunciation/source-name.schema.ts";
import type { CommandMessage, CommandOutput } from "#present/command-output.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import { providerLabels } from "#present/provider-labels.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { languageName } from "#shared/language-name.ts";
import type { ConfigOutcome } from "./config-outcome.types.ts";
import { describeCards } from "./describe-cards.ts";

const SOURCE_NAMES: Readonly<Record<SourceName, string>> = {
  wikimedia: "Wikimedia",
  piper: "the generated voice",
};

export function formatConfigResult(result: Result<ConfigOutcome, CliError>): CommandOutput {
  if (!result.ok) {
    return describeFailure(describeCliError(result.error));
  }
  const messages = describe(result.value);
  return { messages, failed: messages.some(({ kind }) => kind === "error") };
}

function describe(outcome: ConfigOutcome): CommandMessage[] {
  const success = (text: string): CommandMessage[] => [{ kind: "success", text }];
  switch (outcome.kind) {
    case "model":
      return success(
        `${providerLabels[outcome.provider].name} writes your notes with ${outcome.model}`,
      );
    case "deck":
      return success(`New notes go to the deck ${outcome.deck}`);
    case "cards":
      return describeCards(outcome.noteType, outcome.result);
    case "audio":
      return success(
        outcome.sources.length === 0
          ? "New notes get no audio and no transcriptions"
          : `Audio and transcriptions come from ${outcome.sources.map((name) => SOURCE_NAMES[name]).join(", then ")}`,
      );
    case "piper_voice": {
      const language = languageName(outcome.language) ?? outcome.language;
      const { voice, speaker } = outcome.choice;
      const who = speaker === 0 ? voice : `${voice} (speaker ${speaker})`;
      return success(`${who} says the ${language} words that nobody recorded`);
    }
    case "piper_off":
      return [
        {
          kind: "info",
          text: 'The generated voice is off. Its files stay, so "w2d config piper" turns it on at once',
        },
        { kind: "path", text: outcome.folder },
      ];
    case "piper_removed":
      return [{ kind: "info", text: "The generated voice is off and its files are deleted" }];
  }
}
