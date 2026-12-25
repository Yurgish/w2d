import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const reading = {
  id: "reading",
  field: "Reading",
  reveals: ["word"],
  content: "{{Reading}}",
} as const satisfies CardBlock;
