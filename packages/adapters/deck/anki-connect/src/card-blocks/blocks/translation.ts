import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const translation = {
  id: "translation",
  field: "Translation",
  reveals: ["meaning"],
  partOf: { part: "translation", hides: "part" },
  content: "{{Translation}}",
} as const satisfies CardBlock;
