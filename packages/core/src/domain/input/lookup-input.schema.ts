import { z } from "zod";

export const LookupInput = z.object({
  text: z.string(),
  context: z.string().optional(),
  highlight: z.string().optional(),
  sourceLang: z.string().optional(),
  targetLang: z.string().optional(),
});
export type LookupInput = z.infer<typeof LookupInput>;
