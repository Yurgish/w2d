import type { Sense } from "@w2d/core";
import { escapeHtml } from "#format/escape-html.ts";
import { formatExample } from "#format/format-example.ts";
import { uniqueNonEmpty } from "#format/unique-non-empty.ts";
import type { Labels } from "#labels/labels.types.ts";
import type { SensePart } from "./sense-part.types.ts";

const parts = [
  {
    id: "translation",
    required: true,
    content: ({ translations }) => escapeHtml(translations.join(", ")),
  },
  { id: "definition", content: ({ definition }) => escapeHtml(definition) },
  {
    id: "definitionNative",
    fallback: { part: "definition", className: "no-native" },
    content: ({ definitionL1 }) => escapeHtml(definitionL1 ?? ""),
  },
  { id: "examples", content: ({ examples }) => examples.map(formatExample).join("") },
  { id: "exampleTranslation", inside: "examples" },
  // Signs instead of words: they need no translation.
  { id: "synonyms", content: ({ synonyms }) => wordList("≈", synonyms) },
  { id: "antonyms", content: ({ antonyms }) => wordList("≠", antonyms) },
  { id: "register", content: describeUse },
] as const satisfies readonly SensePart[];
export type SensePartId = (typeof parts)[number]["id"];

/** In the order of the menu and of the docs. */
export const SENSE_PARTS: readonly SensePart<SensePartId>[] = parts;

function wordList(sign: string, words: readonly string[]): string {
  const unique = uniqueNonEmpty(words);
  return unique.length === 0 ? "" : `${sign} ${escapeHtml(unique.join(", "))}`;
}

/** How and where the word is used, e.g. "informal · medicine". */
function describeUse({ register, domain }: Sense, labels: Labels): string {
  const style = register === "neutral" ? "" : labels.register[register];
  return escapeHtml(uniqueNonEmpty([style, domain ?? ""]).join(" · "));
}
