import type { PresetId } from "@w2d/deck-anki-connect";

export type CardsRequest =
  /** The user chooses the look after seeing it. */
  | { readonly kind: "ask" }
  | { readonly kind: "preset"; readonly preset: PresetId }
  /** Brings the cards in Anki in line with the settings. */
  | { readonly kind: "apply" }
  /** Brings an old look back, and the settings with it. */
  | { readonly kind: "undo" };
