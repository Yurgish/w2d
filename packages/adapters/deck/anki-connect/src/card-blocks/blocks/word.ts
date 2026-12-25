import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const word = {
  id: "word",
  field: "Word",
  reveals: ["word"],
  content: "{{Word}}",
} as const satisfies CardBlock;
