import type { CommandMessage } from "#present/command-output.types.ts";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import type { CardsResult } from "./config-outcome.types.ts";

export function describeCards(noteType: string, result: CardsResult): CommandMessage[] {
  const cards = `The cards of "${noteType}"`;
  switch (result.state) {
    case "updated":
      return [
        { kind: "success", text: `${cards} have the new look, also the ones you already had` },
      ];
    case "current":
      return [{ kind: "success", text: `${cards} already look like in the settings` }];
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
          text: `${cards} were edited in Anki, so they stay as they are. To replace them, run "w2d config cards" in a terminal`,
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
          text: 'The settings are saved. To update the cards in Anki later, run "w2d config cards --apply"',
        },
      ];
  }
}
