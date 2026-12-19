/** A file that a note refers to. */
export interface NoteMedia {
  readonly fileName: string;
  readonly data: Uint8Array;
}
