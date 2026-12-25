import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const senses = {
  id: "senses",
  field: "Senses",
  sides: {
    "forward.front": "forbidden",
    "forward.back": "required",
    "reverse.front": "forbidden",
    "reverse.back": "required",
  },
  content: "{{Senses}}",
} as const satisfies CardBlock;
