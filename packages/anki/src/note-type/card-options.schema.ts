import { z } from "zod";

/**
 * What the cards show. Notes store all of it anyway, so a change applies to the
 * existing cards too, as soon as the templates in Anki are updated.
 */
export const CardOptions = z.object({
  /** "learning" is the language of the word. */
  definitionLang: z.enum(["learning", "native", "both"]).default("learning"),
  /** Show an example together with the word, before the answer. */
  exampleOnFront: z.boolean().default(true),
  exampleTranslation: z.boolean().default(false),
  synonyms: z.boolean().default(true),
  antonyms: z.boolean().default(false),
  /** Gender and main forms. */
  forms: z.boolean().default(true),
  /** Register, domain, literal translation, and what form of the word was entered. */
  notes: z.boolean().default(false),
});
export type CardOptions = z.input<typeof CardOptions>;
