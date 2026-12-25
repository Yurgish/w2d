import type { Sense } from "@w2d/core";
import type { Labels } from "#labels/labels.types.ts";

/** A part of one meaning that the user can turn on, off, and move. */
export interface SensePart<Id extends string = string> {
  readonly id: Id;
  readonly required?: true;
  /** The class of its row, if other things stand there too; otherwise `part-<id>`. */
  readonly row?: string;
  /** It can be chosen only together with this part. */
  readonly needs?: string;
  /** Shown instead where this part is empty; the meaning gets the class `className`. */
  readonly fallback?: { readonly part: string; readonly className: string };
  /** The part can wait for a tap: what has this class is hidden until then. */
  readonly foldedClass?: string;
  /** Rules that are there only when the part is chosen. */
  readonly stylesWhenShown?: readonly string[];
  /** HTML; empty if this meaning has nothing to show. */
  readonly content?: (sense: Sense, labels: Labels) => string;
}
