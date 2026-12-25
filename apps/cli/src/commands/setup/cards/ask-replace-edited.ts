import type { Terminal } from "#adapters/terminal/terminal.types.ts";

const REPLACE = "replace";

/** Any other answer, also Esc, keeps what the user made. */
export async function askReplaceEdited(noteType: string, terminal: Terminal): Promise<boolean> {
  const chosen = await terminal.select(`You edited the cards of "${noteType}" in Anki`, [
    { value: "keep", label: "Keep mine" },
    {
      value: REPLACE,
      label: 'Replace them; "w2d config cards --undo" brings yours back',
    },
  ]);
  return chosen.ok && chosen.value === REPLACE;
}
