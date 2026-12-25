import type { BlockId } from "#card-blocks/card-blocks.ts";
import type { CardKindId } from "#card-kinds/card-kinds.ts";
import type { SensePartId } from "#senses/sense-parts.ts";

export interface CardSides {
  readonly front: readonly BlockId[];
  readonly back: readonly BlockId[];
}

/** What is on each card, in this order. */
export type CardLayout = Readonly<Record<CardKindId, CardSides>> & {
  /** The parts of each meaning, inside the block `senses`. */
  readonly senses: readonly SensePartId[];
  /** The parts among them that one tap opens; a part that is not in `senses` is not there. */
  readonly folded: readonly SensePartId[];
};
