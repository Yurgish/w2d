import type { Labels } from "#labels/labels.types.ts";
import type { StoredSense } from "#senses/sense-data.schema.ts";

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
  /** When both are shown, this part stays hidden until a tap on that one. */
  readonly openedBy?: string;
  /** HTML; empty if this meaning has nothing to show. */
  readonly content?: (sense: StoredSense, labels: Labels) => string;
}
