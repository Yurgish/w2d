import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const word = {
  id: "word",
  field: "Word",
  sides: {
    "forward.front": "required",
    "forward.back": "redundant",
    "reverse.front": "forbidden",
    "reverse.back": "required",
  },
  content: "{{Word}}",
} as const satisfies CardBlock;
