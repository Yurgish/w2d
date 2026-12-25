import { LayoutSettings } from "@w2d/deck-anki-connect";
import { z } from "zod";

const CardTemplate = z.object({ name: z.string(), front: z.string(), back: z.string() });

/** How the cards of a language looked before a change. */
export const CardBackup = z.object({
  at: z.iso.datetime(),
  look: z.object({ templates: z.array(CardTemplate), css: z.string() }),
  /**
   * The settings that the language had of its own; `null` if it had none, or if this version does
   * not know them any more: the look can be brought back without them.
   */
  cards: LayoutSettings.nullable().catch(null),
});
export type CardBackup = z.infer<typeof CardBackup>;

export const SavedBackups = z.object({
  /** The hash of the look that the program wrote last: any other one is an edit of the user. */
  written: z.string().optional(),
  /** The newest first. */
  backups: z.array(CardBackup),
});
export type SavedBackups = z.infer<typeof SavedBackups>;
