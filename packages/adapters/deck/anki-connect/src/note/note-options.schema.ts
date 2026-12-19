import { z } from "zod";

/** Settings that affect only the notes created after a change. */
export const NoteOptions = z.object({
  addReverse: z.boolean().default(true),
});
export type NoteOptions = z.input<typeof NoteOptions>;
