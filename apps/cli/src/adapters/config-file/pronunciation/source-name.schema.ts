import { z } from "zod";

export const SourceName = z.enum(["wikimedia", "piper"]);
export type SourceName = z.infer<typeof SourceName>;
