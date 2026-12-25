import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const image = {
  id: "image",
  field: "Image",
  sides: {
    "forward.front": "optional",
    "forward.back": "optional",
    "reverse.front": "optional",
    "reverse.back": "optional",
  },
  content: "{{Image}}",
} as const satisfies CardBlock;
