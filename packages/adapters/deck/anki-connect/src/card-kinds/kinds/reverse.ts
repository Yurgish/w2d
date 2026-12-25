import type { CardKind } from "#card-kinds/card-kind.types.ts";

export const reverse = {
  id: "reverse",
  templateName: "Reverse",
  asks: "word",
  enabledBy: "AddReverse",
  front: ["translation"],
  back: ["word", "senses"],
} as const satisfies CardKind;
