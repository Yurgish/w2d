import type { CardLayout, LabelChoice, LayoutSettings } from "@w2d/deck-anki-connect";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";

/** How the cards of the language look before the questions. */
export interface CurrentCards {
  /** The settings that only this language has. */
  readonly own: LayoutSettings | undefined;
  readonly layout: CardLayout;
  readonly labels: LabelChoice;
}

export interface CardsDeps {
  readonly terminal: Terminal;
  /** Opens a page with the cards of all presets, and `custom` next to them. Returns its path. */
  readonly showPreview: (custom?: CardLayout) => Promise<string>;
}
