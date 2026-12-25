import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const image = {
  id: "image",
  field: "Image",
  reveals: [],
  content: "{{Image}}",
} as const satisfies CardBlock;
