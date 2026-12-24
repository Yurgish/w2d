import { z } from "zod";

/** The part of `<voice>.onnx.json` that we read. */
export const VoiceConfig = z.object({
  num_speakers: z.int().positive().catch(1),
  speaker_id_map: z.record(z.string(), z.int().min(0)).catch({}),
});
export type VoiceConfig = z.infer<typeof VoiceConfig>;
