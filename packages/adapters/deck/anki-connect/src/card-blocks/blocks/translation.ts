import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const translation = {
  id: "translation",
  field: "Translation",
  sides: {
    "forward.front": "forbidden",
    "forward.back": "redundant",
    "reverse.front": "required",
    "reverse.back": "redundant",
  },
  content: "{{Translation}}",
} as const satisfies CardBlock;
