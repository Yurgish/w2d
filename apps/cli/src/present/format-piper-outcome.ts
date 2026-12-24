import type { CommandOutput } from "#present/command-output.types.ts";
import { languageName } from "#shared/language-name.ts";
import type { PiperOutcome } from "#shared/piper-outcome.types.ts";

export function formatPiperOutcome(outcome: PiperOutcome): CommandOutput {
  switch (outcome.kind) {
    case "voice": {
      const language = languageName(outcome.language) ?? outcome.language;
      const { voice, speaker } = outcome.choice;
      const who = speaker === 0 ? voice : `${voice} (speaker ${speaker})`;
      const text = `${who} says the ${language} words that nobody recorded`;
      return { messages: [{ kind: "success", text }], failed: false };
    }
    case "off": {
      const text =
        'The generated voice is off. Its files stay, so "w2d config piper" turns it on at once';
      return {
        messages: [
          { kind: "info", text },
          { kind: "path", text: outcome.folder },
        ],
        failed: false,
      };
    }
    case "removed":
      return {
        messages: [{ kind: "info", text: "The generated voice is off and its files are deleted" }],
        failed: false,
      };
  }
}
