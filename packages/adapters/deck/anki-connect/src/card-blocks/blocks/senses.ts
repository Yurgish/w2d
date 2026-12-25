import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const senses = {
  id: "senses",
  field: "Senses",
  reveals: ["word", "meaning"],
  content: "{{Senses}}",
} as const satisfies CardBlock;
