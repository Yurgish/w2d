import { primaryLanguage } from "@w2d/core";
import { z } from "zod";
import { blockList } from "#card-blocks/block-list.schema.ts";
import { SensePartList } from "#senses/sense-part-list.schema.ts";
import { PRESET_IDS } from "./presets.ts";

const LayoutSettings = z.strictObject({
  preset: z.enum(PRESET_IDS).optional(),
  forward: z
    .strictObject({
      front: blockList("forward.front").optional(),
      back: blockList("forward.back").optional(),
    })
    .optional(),
  reverse: z
    .strictObject({
      front: blockList("reverse.front").optional(),
      back: blockList("reverse.back").optional(),
    })
    .optional(),
  senses: SensePartList.optional(),
});
export type LayoutSettings = z.infer<typeof LayoutSettings>;

/** A list that is set replaces the whole list of the preset. */
export const CardSettings = LayoutSettings.extend({
  /** By the main code of the language, because a language has one note type. */
  byLanguage: z
    .record(z.string(), LayoutSettings)
    .superRefine((languages, ctx) => {
      for (const code of Object.keys(languages)) {
        const main = primaryLanguage(code);
        if (code !== main) {
          ctx.addIssue({
            code: "custom",
            path: [code],
            message: `Use "${main}" instead of "${code}": all its accents have the same cards`,
          });
        }
      }
    })
    .optional(),
});
export type CardSettings = z.infer<typeof CardSettings>;
