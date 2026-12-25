import { z } from "zod";

/** Whose language the labels of a card are in. */
export const LabelChoice = z.enum(["learning", "native", "english"]);
export type LabelChoice = z.infer<typeof LabelChoice>;
