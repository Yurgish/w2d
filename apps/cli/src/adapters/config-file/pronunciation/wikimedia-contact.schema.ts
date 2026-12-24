import { z } from "zod";

/** Goes into the User-Agent header, between brackets and after a semicolon. */
export const WikimediaContact = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[^\p{Cc}();]+$/u, "Write it without brackets and semicolons");
export type WikimediaContact = z.infer<typeof WikimediaContact>;
