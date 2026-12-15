import { z } from "zod";

/**
 * Notes store all of it anyway, so a change applies to existing cards
 * as soon as the templates in Anki are updated.
 */
export const CardOptions = z.object({
  definitionLang: z.enum(["learning", "native", "both"]).default("learning"),
  exampleOnFront: z.boolean().default(true),
  exampleTranslation: z.boolean().default(false),
  synonyms: z.boolean().default(true),
  antonyms: z.boolean().default(false),
  forms: z.boolean().default(true),
  notes: z.boolean().default(false),
});
export type CardOptions = z.input<typeof CardOptions>;
