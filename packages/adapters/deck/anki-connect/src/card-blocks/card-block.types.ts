import type { CardField } from "#note/note-fields.ts";
import type { SensePartId } from "#senses/sense-parts.ts";
import type { CardSide } from "./card-sides.ts";

/**
 * `forbidden` would give the answer away.
 * `redundant` is already there: on the question or inside another block.
 */
export type BlockRule = "required" | "optional" | "forbidden" | "redundant";

/** A part of a card that the user can turn on, off, and move. */
export interface CardBlock<Id extends string = string> {
  readonly id: Id;
  /** A note where it is empty has no such block. */
  readonly field: CardField;
  readonly sides: Readonly<Record<CardSide, BlockRule>>;
  /** The answer hides this block of the question if the meanings show this part. */
  readonly repeatedIn?: SensePartId;
  /** HTML with fields of the note as `{{Field}}`. */
  readonly content: string;
}
