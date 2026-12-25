import { z } from "zod";

export const VoiceQuality = z.enum(["x_low", "low", "medium", "high"]);
export type VoiceQuality = z.infer<typeof VoiceQuality>;
