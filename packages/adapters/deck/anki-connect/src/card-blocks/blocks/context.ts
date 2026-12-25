import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const context = {
  id: "context",
  field: "Context",
  reveals: ["word"],
  content: "{{Context}}",
} as const satisfies CardBlock;
