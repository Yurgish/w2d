import type { BlockId } from "#card-blocks/card-blocks.ts";
import type { SensePartId } from "#senses/sense-parts.ts";

export interface CardSides {
  readonly front: readonly BlockId[];
  readonly back: readonly BlockId[];
}

/** What is on the cards, in this order. */
export interface CardLayout {
  readonly forward: CardSides;
  readonly reverse: CardSides;
  /** The parts of each meaning, inside the block `senses`. */
  readonly senses: readonly SensePartId[];
}
