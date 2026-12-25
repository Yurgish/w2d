import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const example = {
  id: "example",
  field: "Examples",
  reveals: ["word"],
  partOf: "senses",
  repeatedIn: "examples",
  content: "{{Examples}}",
} as const satisfies CardBlock;
