import { Analysis } from "@w2d/core";
import { z } from "zod";

const { entryType, lemma, article, gender, forms, literalTranslation, inputFormNote, senses } =
  Analysis.shape;

/** The part of the analysis that the text of a card is made of. */
export const SenseData = z.object({
  entryType,
  lemma,
  article,
  gender,
  forms,
  literalTranslation,
  inputFormNote,
  senses,
});
export type SenseData = z.infer<typeof SenseData>;
