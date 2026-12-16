import { z } from "zod";

/** `simple` is `/…/`, as in learner's dictionaries; `detailed` is `[…]`, with every nuance. */
export const TranscriptionStyle = z.enum(["simple", "detailed", "both"]);
export type TranscriptionStyle = z.infer<typeof TranscriptionStyle>;
