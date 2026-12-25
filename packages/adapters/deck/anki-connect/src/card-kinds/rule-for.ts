import type { CardBlock } from "#card-blocks/card-block.types.ts";
import type { CardKind, CardSide, SideRule } from "./card-kind.types.ts";

/** The only place that relates blocks to cards. What a card needs wins over what a block reveals. */
export function ruleFor(block: CardBlock, card: CardKind, side: CardSide): SideRule {
  const isIn = (ids: readonly string[]) => ids.includes(block.id);
  if (isIn(card[side])) {
    return "required";
  }
  if (side === "front") {
    return block.reveals.includes(card.asks) ? "forbidden" : "optional";
  }
  return isIn(card.front) || block.partOf ? "redundant" : "optional";
}
