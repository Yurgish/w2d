import type { CardLook } from "#note-type/note-type.types.ts";

/**
 * How a note type in Anki differs from what the program would make now.
 * - `outdated`: nobody touched it, so it can be replaced;
 * - `edited`: the user changed it in Anki;
 * - `newer`: another computer has a newer program.
 */
export type LookState = "current" | "outdated" | "edited" | "newer";

export type InstalledNoteType =
  { readonly state: "missing" } | { readonly state: LookState; readonly look: CardLook };
