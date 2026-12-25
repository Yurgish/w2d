import { fnv1a } from "#shared/fnv1a.ts";
import type { NoteType } from "./note-type.types.ts";
import { TEMPLATE_VERSION } from "./template-version.ts";

/**
 * Leaves a line at the end of the styles. If the hash no longer fits the templates and the
 * styles, somebody edited them in Anki, and they must not be replaced without asking.
 */
export function signNoteType(noteType: NoteType): NoteType {
  const css = noteType.css.trimEnd();
  const hash = hashLook({ ...noteType, css });
  return { ...noteType, css: `${css}\n\n/* w2d:${TEMPLATE_VERSION}:${hash} */` };
}

function hashLook({ templates, css }: NoteType): string {
  const texts = [...templates.flatMap(({ name, front, back }) => [name, front, back]), css];
  // The parts of a list cannot run into each other, and systems end lines differently.
  const look = JSON.stringify(texts.map((text) => text.replaceAll("\r\n", "\n")));
  return fnv1a(new TextEncoder().encode(look));
}
