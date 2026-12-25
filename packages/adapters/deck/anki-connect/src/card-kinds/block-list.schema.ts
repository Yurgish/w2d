import { z } from "zod";
import { CARD_BLOCKS } from "#card-blocks/card-blocks.ts";
import { listProblems } from "#shared/list-problems.ts";
import type { CardKind, CardSide, SideRule } from "./card-kind.types.ts";
import { ruleFor } from "./rule-for.ts";

const BlockId = z.enum(CARD_BLOCKS.map(({ id }) => id));

const REFUSALS: Partial<Record<SideRule, string>> = {
  forbidden: "would give the answer away",
  redundant: "is already on the card",
};

/** The blocks of one side, in the order they are on the card. */
export function blockList(card: CardKind, side: CardSide) {
  const items = CARD_BLOCKS.map((block) => {
    const rule = ruleFor(block, card, side);
    return { id: block.id, required: rule === "required", refusal: REFUSALS[rule] };
  });
  return z
    .array(BlockId)
    .readonly()
    .superRefine((ids, ctx) => {
      for (const message of listProblems(`${card.id}.${side}`, ids, items)) {
        ctx.addIssue({ code: "custom", message });
      }
    });
}
