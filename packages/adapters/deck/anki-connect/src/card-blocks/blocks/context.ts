import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const context = {
  id: "context",
  field: "Context",
  sides: {
    "forward.front": "optional",
    "forward.back": "optional",
    "reverse.front": "forbidden",
    "reverse.back": "optional",
  },
  content: "{{Context}}",
} as const satisfies CardBlock;
