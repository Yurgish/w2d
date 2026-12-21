import { z } from "zod";

/** How fast to send requests when there are many words. */
export const LlmLimits = z.strictObject({
  /** How many words to work on at the same time. */
  parallel: z.int().positive(),
  /** Without it, the pace is not limited. */
  requestsPerMinute: z.int().positive().optional(),
  /** How long to wait after a refusal if the provider does not say. */
  pauseSeconds: z.int().positive(),
  /** How many pauses in a row may not help before we stop. */
  maxPauses: z.int().min(0),
});
export type LlmLimits = z.infer<typeof LlmLimits>;
