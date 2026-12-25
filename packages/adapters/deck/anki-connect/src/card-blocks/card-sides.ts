export const CARD_SIDES = [
  "forward.front",
  "forward.back",
  "reverse.front",
  "reverse.back",
] as const;
export type CardSide = (typeof CARD_SIDES)[number];
