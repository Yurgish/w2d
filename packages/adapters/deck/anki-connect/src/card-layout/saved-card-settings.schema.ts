import { z } from "zod";
import { CardSettings } from "./card-settings.schema.ts";
import { DEFAULT_PRESET, PRESETS } from "./presets.ts";

/** The settings of cards before presets. Nothing writes them any more. */
const OldFlags = z.object({
  definitionLang: z.enum(["learning", "native", "both"]).optional(),
  exampleOnFront: z.boolean().optional(),
  exampleTranslation: z.boolean().optional(),
  synonyms: z.boolean().optional(),
  antonyms: z.boolean().optional(),
  forms: z.boolean().optional(),
  notes: z.boolean().optional(),
});
type OldFlags = z.infer<typeof OldFlags>;

/** As in the file of the user, which may still have the old settings: the new ones win. */
export const SavedCardSettings = z
  .strictObject({ ...OldFlags.shape, ...CardSettings.shape })
  .transform((saved): CardSettings => {
    const old = OldFlags.parse(saved);
    const settings = CardSettings.strip().parse(saved);
    const hasOld = Object.values(old).some((flag) => flag !== undefined);
    // A preset is a choice of the whole look, so nothing is left of the old one.
    if (!hasOld || settings.preset) {
      return settings;
    }
    const { forward, reverse, senses } = translateFlags(old);
    return {
      ...settings,
      forward: { ...forward, ...settings.forward },
      reverse: { ...reverse, ...settings.reverse },
      senses: settings.senses ?? senses,
      folded: settings.folded ?? [],
    };
  });

/** The default preset with only what the flags change. They had both definitions open. */
function translateFlags(flags: OldFlags) {
  const { forward, reverse, senses } = PRESETS[DEFAULT_PRESET];
  const back = <Id extends string>(list: readonly Id[]) =>
    list.filter((id) => id !== "forms" || flags.forms !== false);
  const notes = flags.notes ? (["notes"] as const) : [];
  return {
    forward: {
      front: forward.front.filter((id) => id !== "example" || flags.exampleOnFront !== false),
      back: [...back(forward.back), ...notes],
    },
    reverse: { back: [...back(reverse.back), ...notes] },
    senses: [
      ...senses.flatMap((id) => {
        switch (id) {
          case "definition":
            return definitions(flags.definitionLang);
          case "definitionNative":
            return [];
          case "exampleTranslation":
          case "synonyms":
            return flags[id] === false ? [] : id;
          default:
            return id;
        }
      }),
      ...(flags.antonyms ? (["antonyms"] as const) : []),
    ],
  };
}

function definitions(language: OldFlags["definitionLang"] = "learning") {
  return {
    learning: ["definition"] as const,
    native: ["definitionNative"] as const,
    both: ["definition", "definitionNative"] as const,
  }[language];
}
