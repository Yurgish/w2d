import type { CardField } from "#note/note-fields.ts";
import type { SensePartId } from "#senses/sense-parts.ts";

/** What a card can ask for. */
export type Answer = "word" | "meaning";

/** A part of a card that the user can turn on, off, and move. It knows nothing about the cards. */
export interface CardBlock<Id extends string = string> {
  readonly id: Id;
  /** A note where it is empty has no such block. */
  readonly field: CardField;
  /** What the learner can guess from it. */
  readonly reveals: readonly Answer[];
  /** The block that shows the same on the answer. */
  readonly partOf?: "senses";
  /** The answer hides this block of the question if the meanings show this part. */
  readonly repeatedIn?: SensePartId;
  /** HTML with fields of the note as `{{Field}}`. */
  readonly content: string;
}
