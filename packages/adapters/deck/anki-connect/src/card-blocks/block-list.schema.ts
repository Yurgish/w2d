import { z } from "zod";
import { listProblems } from "#shared/list-problems.ts";
import type { BlockRule } from "./card-block.types.ts";
import { CARD_BLOCKS } from "./card-blocks.ts";
import type { CardSide } from "./card-sides.ts";

const BlockId = z.enum(CARD_BLOCKS.map(({ id }) => id));

const REFUSALS: Partial<Record<BlockRule, string>> = {
  forbidden: "would give the answer away",
  redundant: "is already on the card",
};

/** The blocks of one side, in the order they are on the card. */
export function blockList(side: CardSide) {
  const items = CARD_BLOCKS.map(({ id, sides }) => ({
    id,
    required: sides[side] === "required",
    refusal: REFUSALS[sides[side]],
  }));
  return z.array(BlockId).superRefine((ids, ctx) => {
    for (const message of listProblems(side, ids, items)) {
      ctx.addIssue({ code: "custom", message });
    }
  });
}
