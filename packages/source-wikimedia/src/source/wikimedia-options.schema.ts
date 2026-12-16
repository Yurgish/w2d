import { z } from "zod";

export const WikimediaOptions = z.object({
  /** Wikimedia requires a contact in it: an address of the project or an email. */
  userAgent: z.string().min(1),
  /** Separately for finding the word and for loading the audio. */
  timeoutMs: z.int().positive().default(5000),
});
export type WikimediaOptions = z.input<typeof WikimediaOptions>;
