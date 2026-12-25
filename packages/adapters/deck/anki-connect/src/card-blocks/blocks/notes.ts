import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const notes = {
  id: "notes",
  field: "Notes",
  reveals: ["word", "meaning"],
  content: "{{Notes}}",
} as const satisfies CardBlock;
