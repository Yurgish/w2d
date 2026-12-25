import { hashLook } from "./hash-look.ts";
import type { NoteType } from "./note-type.types.ts";
import { TEMPLATE_VERSION } from "./template-version.ts";

/**
 * Leaves a line at the end of the styles. If the hash no longer fits the templates and the
 * styles, somebody edited them in Anki, and they must not be replaced without asking.
 */
export function signNoteType(noteType: NoteType): NoteType {
  const css = noteType.css.trimEnd();
  const hash = hashLook({ templates: noteType.templates, css });
  return { ...noteType, css: `${css}\n\n/* w2d:${TEMPLATE_VERSION}:${hash} */` };
}
