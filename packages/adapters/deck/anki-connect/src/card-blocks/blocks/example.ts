import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const example = {
  id: "example",
  field: "Examples",
  reveals: ["word"],
  partOf: { part: "examples", hides: "block" },
  content: "{{Examples}}",
} as const satisfies CardBlock;
