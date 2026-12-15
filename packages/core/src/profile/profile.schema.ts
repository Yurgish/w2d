import { z } from "zod";

export const Profile = z.object({
  nativeLang: z.string().min(1),
  /** The first one is active: it wins when the language of the input is unclear. */
  learningLangs: z.array(z.string().min(1)).min(1),
});
export type Profile = z.infer<typeof Profile>;
