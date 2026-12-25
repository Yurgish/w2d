import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const forms = {
  id: "forms",
  field: "Forms",
  reveals: ["word"],
  content: "{{Forms}}",
} as const satisfies CardBlock;
