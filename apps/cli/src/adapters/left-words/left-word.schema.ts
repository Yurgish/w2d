import { z } from "zod";

const Word = z.object({ text: z.string(), context: z.string().optional() });

/** One line of the file: a word to add, or a note that it needs nothing more. */
export const LeftWordLine = z.union([
  z.object({ ...Word.shape, since: z.iso.datetime() }),
  z.object({ ...Word.shape, done: z.literal(true) }),
]);
export type LeftWordLine = z.infer<typeof LeftWordLine>;
