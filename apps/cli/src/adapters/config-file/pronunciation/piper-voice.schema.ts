import { z } from "zod";

/** Just the voice for its first speaker; an object for another speaker of a voice made from many. */
export const PiperVoice = z
  .union([z.string().min(1), z.strictObject({ voice: z.string().min(1), speaker: z.int().min(0) })])
  .transform((value) => (typeof value === "string" ? { voice: value, speaker: 0 } : value));
export type PiperVoice = z.infer<typeof PiperVoice>;
