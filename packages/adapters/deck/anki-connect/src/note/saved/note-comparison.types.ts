export type NoteComparison =
  /** A later version of the program wrote it. */
  | { readonly status: "newer" }
  /** Its data is missing or broken, so there is nothing to build the fields from. */
  | { readonly status: "unreadable" }
  | ComparedNote;

/** The fields that are in neither of the lists are up to date. */
export interface ComparedNote {
  readonly status: "compared";
  /** The new HTML of the fields that only the program has written. */
  readonly outdated: Readonly<Record<string, string>>;
  /** `W2dMeta` to write together with `outdated`. */
  readonly meta: string;
  /** Names of the fields that the user has changed. */
  readonly edited: readonly string[];
}
