import { z } from "zod";

/** `voices.json` of the samples site: its keys are the voices that have a sample. */
export const SampleList = z.record(
  z.string(),
  z.object({
    num_speakers: z.int().positive().catch(1),
    speaker_id_map: z.record(z.string(), z.int().min(0)).catch({}),
  }),
);
export type SampleList = z.infer<typeof SampleList>;
