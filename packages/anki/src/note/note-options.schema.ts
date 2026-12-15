import { z } from "zod";

/** Settings that affect only the notes created after a change. */
export const NoteOptions = z.object({
  /** Also ask for the word by its translation. Never applies to sentences and proverbs. */
  addReverse: z.boolean().default(true),
});
export type NoteOptions = z.input<typeof NoteOptions>;
