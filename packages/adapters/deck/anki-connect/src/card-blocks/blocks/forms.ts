import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const forms = {
  id: "forms",
  field: "Forms",
  sides: {
    "forward.front": "optional",
    "forward.back": "optional",
    "reverse.front": "forbidden",
    "reverse.back": "optional",
  },
  content: "{{Forms}}",
} as const satisfies CardBlock;
