import type { Sense } from "@w2d/core";
import type { Labels } from "#labels/labels.types.ts";

/** A part of one meaning that the user can turn on, off, and move. */
export interface SensePart<Id extends string = string> {
  readonly id: Id;
  readonly required?: true;
  /** The part that it belongs to: it is written there and cannot be shown without it. */
  readonly inside?: string;
  /** Shown instead where this part is empty; the meaning gets the class `className`. */
  readonly fallback?: { readonly part: string; readonly className: string };
  /** HTML; empty if this meaning has nothing to show. */
  readonly content?: (sense: Sense, labels: Labels) => string;
}
