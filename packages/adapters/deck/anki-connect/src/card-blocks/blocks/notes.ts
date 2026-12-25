import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const notes = {
  id: "notes",
  field: "Notes",
  sides: {
    "forward.front": "forbidden",
    "forward.back": "optional",
    "reverse.front": "forbidden",
    "reverse.back": "optional",
  },
  content: "{{Notes}}",
} as const satisfies CardBlock;
