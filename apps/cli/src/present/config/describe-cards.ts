import type { CommandMessage } from "#present/command-output.types.ts";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import type { CardsResult } from "./config-outcome.types.ts";

const HOW_TO_REPEAT = {
  apply:
    'The settings are saved. To update the cards in Anki later, run "w2d config cards --apply"',
  undo: 'The settings stay as they were. Run "w2d config cards --undo" again later',
} as const;

export function describeCards(noteType: string, result: CardsResult): CommandMessage[] {
  const cards = `The cards of "${noteType}"`;
  switch (result.state) {
    case "updated":
      return [
        { kind: "success", text: `${cards} have the new look, also the ones you already had` },
      ];
    case "current":
      return [{ kind: "success", text: `${cards} already look like in the settings` }];
    case "restored":
      return [
        {
          kind: "success",
          text: `${cards} look like before, and so do the settings of the language`,
        },
        ...(result.isAsSettings
          ? []
          : [
              {
                kind: "info" as const,
                text: 'The settings do not describe exactly this look: the common ones, "cards.css", or the cards in Anki were changed by hand',
              },
            ]),
      ];
    case "missing":
      return [
        {
          kind: "success",
          text: `Anki has no "${noteType}" yet: "w2d add" makes it with this look`,
        },
      ];
    case "kept":
      return [{ kind: "info", text: `${cards} stay as you edited them in Anki` }];
    case "edited":
      return [
        {
          kind: "error",
          text: `${cards} were edited in Anki, so they stay as they are. In a terminal, "w2d config cards" and its --undo ask whether to replace them`,
        },
      ];
    case "newer":
      return [
        {
          kind: "error",
          text: `${cards} were made by a newer version of w2d, so they stay as they are. Update w2d: npm install --global words2deck`,
        },
      ];
    case "failed":
      return [
        { kind: "error", text: describeDiagnosis(result.diagnosis) },
        {
          kind: "info",
          text: HOW_TO_REPEAT[result.during],
        },
      ];
  }
}
