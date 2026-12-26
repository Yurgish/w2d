import type { ImageFile, LookupInput } from "@w2d/core";

/** What the user asks to add. */
export type AddRequest =
  | {
      readonly kind: "word";
      readonly input: LookupInput;
      /** Goes on the card. */
      readonly image?: ImageFile | undefined;
    }
  | { readonly kind: "list"; readonly list: ListText }
  | { readonly kind: "left" };

export interface ListText {
  /** `-` when the list is not in a file. */
  readonly path: string;
  readonly text: string;
  readonly lines: readonly LookupInput[];
}

export interface RequestFlags {
  readonly clipboard?: boolean | undefined;
  readonly context?: readonly string[] | undefined;
  readonly file?: string | undefined;
  readonly image?: string | undefined;
  readonly left?: boolean | undefined;
  readonly picture?: boolean | undefined;
}
