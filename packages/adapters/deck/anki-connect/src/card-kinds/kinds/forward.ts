import type { CardKind } from "#card-kinds/card-kind.types.ts";

export const forward = {
  id: "forward",
  templateName: "Forward",
  asks: "meaning",
  front: ["word"],
  back: ["senses"],
} as const satisfies CardKind;
