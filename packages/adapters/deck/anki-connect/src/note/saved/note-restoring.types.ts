type Texts = Readonly<Record<string, string>>;

/** What is known about a note from before a change. */
export interface NoteBefore {
  /** The changed fields as they were. */
  readonly old: Texts;
  /** The hashes of the same fields after the change. */
  readonly written: Texts;
}

export interface NoteRestoring {
  /** What to write; empty if the note is as it was. */
  readonly next: Texts;
  /** Names of the fields that somebody changed after that, so they stay. */
  readonly changedLater: readonly string[];
}
