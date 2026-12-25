import type { CardField } from "#note/note-fields.ts";
import type { SensePartId } from "#senses/sense-parts.ts";

/** What a card can ask for. */
export type Answer = "word" | "meaning";

/**
 * What the answer hides when the question has the block too: the block itself, or the part,
 * which stays when there are several meanings, because each one needs its own.
 */
export interface InSenses {
  readonly part: SensePartId;
  readonly hides: "block" | "part";
}

/** A part of a card that the user can turn on, off, and move. It knows nothing about the cards. */
export interface CardBlock<Id extends string = string> {
  readonly id: Id;
  /** A note where it is empty has no such block. */
  readonly field: CardField;
  /** What the learner can guess from it. */
  readonly reveals: readonly Answer[];
  /** The block `senses` shows the same in one of its parts. */
  readonly partOf?: InSenses;
  /** HTML with fields of the note as `{{Field}}`. */
  readonly content: string;
}
