import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const reading = {
  id: "reading",
  field: "Reading",
  sides: {
    "forward.front": "optional",
    "forward.back": "optional",
    "reverse.front": "forbidden",
    "reverse.back": "optional",
  },
  content: "{{Reading}}",
} as const satisfies CardBlock;
