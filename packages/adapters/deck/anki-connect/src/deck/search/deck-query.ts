/** Finds the notes of these types that are in the deck itself. */
export function deckQuery(deck: string, noteTypes: readonly string[]): string {
  return [
    `deck:"${escapeSearch(deck)}"`,
    // The search includes nested decks, but the duplicate check does not.
    `-deck:"${escapeSearch(`${deck}::`)}*"`,
    `(${noteTypes.map((name) => `note:"${escapeSearch(name)}"`).join(" OR ")})`,
  ].join(" ");
}

/** `*` and `_` are wildcards in the Anki search. */
export function escapeSearch(text: string): string {
  return text.replaceAll(/[\\"*_:]/gu, "\\$&");
}
