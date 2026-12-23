import { z } from "zod";

export const Release = z.object({
  assets: z.array(
    z.object({
      name: z.string(),
      browser_download_url: z.string(),
      size: z.number(),
      digest: z.string().nullable().optional(),
    }),
  ),
});
export type Release = z.infer<typeof Release>;
