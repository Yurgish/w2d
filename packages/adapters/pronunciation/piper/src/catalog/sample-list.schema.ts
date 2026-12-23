import { z } from "zod";

/** `voices.json` of the samples site: its keys are the voices that have a sample. */
export const SampleList = z.record(z.string(), z.unknown());
export type SampleList = z.infer<typeof SampleList>;
