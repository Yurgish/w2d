import { z } from "zod";

/** Grows when `SenseData` or `W2dMeta` change so that an older program cannot read them. */
export const NOTE_VERSION = 3;

/** What the program needs from `W2dMeta` to build the note again; the rest stays as it is. */
export const NoteMeta = z.looseObject({
  v: z.number(),
  /** The language of the word. */
  src: z.string(),
  /** The native language. */
  dst: z.string(),
  /** The language of the labels. */
  labels: z.string(),
  /** Of each text field, as the program wrote it. */
  hashes: z.record(z.string(), z.string()),
});
export type NoteMeta = z.infer<typeof NoteMeta>;
