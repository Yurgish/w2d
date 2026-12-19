import { z } from "zod";

/** The answer of `GET /models`; servers add other fields. */
export const ModelList = z.object({ data: z.array(z.object({ id: z.string() })) });
export type ModelList = z.infer<typeof ModelList>;
