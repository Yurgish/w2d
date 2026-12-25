import type { BlockId } from "#card-blocks/card-blocks.ts";
import { CARD_BLOCKS } from "#card-blocks/card-blocks.ts";
import type { CardKind, CardSide } from "./card-kind.types.ts";
import { ruleFor } from "./rule-for.ts";

/**
 * What the user can choose for a side: `required` is there in any case.
 * `shown` are the blocks that the card already has on the question.
 */
export function sideChoices(card: CardKind, side: CardSide, shown: readonly BlockId[] = []) {
  const withRule = (rule: "required" | "optional") =>
    CARD_BLOCKS.flatMap((block) => (ruleFor(block, card, side) === rule ? block.id : []));
  return {
    required: withRule("required"),
    optional: withRule("optional").filter((id) => !shown.includes(id)),
  };
}
