import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const example = {
  id: "example",
  field: "Examples",
  sides: {
    "forward.front": "optional",
    "forward.back": "redundant",
    "reverse.front": "forbidden",
    "reverse.back": "redundant",
  },
  repeatedIn: "examples",
  content: "{{Examples}}",
} as const satisfies CardBlock;
