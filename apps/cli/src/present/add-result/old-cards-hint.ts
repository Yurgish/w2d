import type { CommandMessage } from "#present/command-output.types.ts";

export const OLD_CARDS_HINT: CommandMessage = {
  kind: "info",
  text: 'Your cards in Anki have an older look than in the settings: run "w2d config cards --apply"',
};
