import { fnv1a } from "#shared/fnv1a.ts";
import type { CardLook } from "./note-type.types.ts";

/** Of the styles without our signature: they cannot have their own hash inside. */
export function hashLook({ templates, css }: CardLook): string {
  const texts = [...templates.flatMap(({ name, front, back }) => [name, front, back]), css];
  // The parts of a list cannot run into each other, and systems end lines differently.
  const look = JSON.stringify(texts.map((text) => text.replaceAll("\r\n", "\n")));
  return fnv1a(new TextEncoder().encode(look));
}
