import { z } from "zod";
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
  return z.array(BlockId).superRefine((ids, ctx) => {
    const report = (id: string, problem: string) =>
      ctx.addIssue({ code: "custom", message: `${side}: "${id}" ${problem}` });

    for (const { id, sides } of CARD_BLOCKS) {
      const rule: BlockRule = sides[side];
      const count = ids.filter((listed) => listed === id).length;
      const refusal = REFUSALS[rule];
      if (count === 0 && rule === "required") {
        report(id, "is required");
      }
      if (count > 0 && refusal) {
        report(id, refusal);
      }
      if (count > 1) {
        report(id, "is listed twice");
      }
    }
  });
}
