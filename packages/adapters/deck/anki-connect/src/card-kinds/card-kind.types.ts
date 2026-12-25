import type { Answer } from "#card-blocks/card-block.types.ts";
import type { BlockId } from "#card-blocks/card-blocks.ts";
import type { CardField } from "#note/note-fields.ts";

export type CardSide = "front" | "back";

/** `redundant` is already there: on the question or inside another block. */
export type SideRule = "required" | "optional" | "forbidden" | "redundant";

/** A card that Anki makes of a note. */
export interface CardKind<Id extends string = string> {
  readonly id: Id;
  /** Never change it: Anki keeps the history of the cards by it. */
  readonly templateName: string;
  readonly asks: Answer;
  /** Only notes where this field is filled have the card. */
  readonly enabledBy?: CardField;
  /** The blocks that each side must have. */
  readonly front: readonly BlockId[];
  readonly back: readonly BlockId[];
}
