import { z } from "zod";

const Texts = z.record(z.string(), z.string());

/** The notes that one run of `w2d migrate` changed. */
export const NoteBackup = z.object({
  at: z.iso.datetime(),
  deck: z.string(),
  notes: z.array(
    z.object({
      id: z.number(),
      /** To name the note even if it is not in Anki any more. */
      word: z.string(),
      /** Only the changed fields, as they were. */
      old: Texts,
      /** The hashes of the same fields after the change: another one is a later edit of the user. */
      written: Texts,
    }),
  ),
});
export type NoteBackup = z.infer<typeof NoteBackup>;
