import { z } from "zod";

export const SourceName = z.enum(["wikimedia"]);
export type SourceName = z.infer<typeof SourceName>;
