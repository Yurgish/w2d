import type { Analysis } from "@w2d/core";
import { uniqueNonEmpty } from "../format/unique-non-empty.ts";

export function buildTags({ senses }: Analysis, language: string): string[] {
  return uniqueNonEmpty([
    "w2d",
    `lang::${language}`,
    ...senses.map((sense) => `pos::${sense.partOfSpeech}`),
    ...senses.map(({ domain }) => domainTag(domain ?? "")),
  ]);
}

/** Tags that `buildTags` writes; all others belong to the user. */
export function isOwnTag(tag: string): boolean {
  return tag === "w2d" || /^(?:lang|pos|domain)::/u.test(tag);
}

/** Anki separates tags by spaces, so a tag cannot contain them. */
function domainTag(domain: string): string {
  const name = domain.trim().toLowerCase().replaceAll(/\s+/gu, "_");
  return name === "" ? "" : `domain::${name}`;
}
