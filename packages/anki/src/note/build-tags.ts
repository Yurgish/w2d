import type { Analysis } from "@w2d/core";
import { unique } from "../format/unique.ts";

/** `language` is a primary code, e.g. "en". */
export function buildTags({ senses }: Analysis, language: string): string[] {
  return unique([
    "w2d",
    `lang::${language}`,
    ...senses.map((sense) => `pos::${sense.partOfSpeech}`),
    ...senses.map(({ domain }) => domainTag(domain ?? "")),
  ]);
}

/** Anki separates tags by spaces, so a tag cannot contain them. */
function domainTag(domain: string): string {
  const name = domain.trim().toLowerCase().replace(/\s+/gu, "_");
  return name === "" ? "" : `domain::${name}`;
}
