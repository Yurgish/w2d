import type { NoteMedia } from "#note/note-media.types.ts";

export interface PronunciationPart {
  /** Plain text. */
  readonly ipa: string;
  /** HTML, like every field of a note. */
  readonly audio: string;
  readonly audioSource: string;
  /** For the hidden field; missing if nobody looked for the pronunciation. */
  readonly origin?: object;
  readonly media?: NoteMedia;
}
