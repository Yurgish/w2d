import { primaryLanguage } from "@w2d/core";
import { z } from "zod";
import { blockList } from "#card-kinds/block-list.schema.ts";
import { mapCards } from "#card-kinds/map-cards.ts";
import { LabelChoice } from "#labels/label-choice.schema.ts";
import { FoldedPartList } from "#senses/folded-part-list.schema.ts";
import { SensePartList } from "#senses/sense-part-list.schema.ts";
import { PRESET_IDS } from "./presets.ts";

/** The settings that a language can have of its own. */
export const LayoutSettings = z.strictObject({
  preset: z.enum(PRESET_IDS).optional(),
  /** Written into the note, so it matters only for new ones. */
  labels: LabelChoice.optional(),
  ...mapCards((card) =>
    z
      .strictObject({
        front: blockList(card, "front").optional(),
        back: blockList(card, "back").optional(),
      })
      .optional(),
  ),
  senses: SensePartList.optional(),
  folded: FoldedPartList.optional(),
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
