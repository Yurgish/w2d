import type { Labels } from "#labels/labels.types.ts";
import type { StoredSense } from "#senses/sense-data.schema.ts";
import { escapeHtml } from "./escape-html.ts";

/**
 * The translation with what tells the meanings apart. The styles hide the part of speech when
 * all meanings have the same one, and the preposition when it is already in the word.
 */
export function formatSenseHead(
  { translations, fixedPreposition, partOfSpeech }: StoredSense,
  labels: Labels,
): string {
  return [
    ["part-translation", translations.join(", ")],
    ["part-preposition", fixedPreposition ? `+ ${fixedPreposition}` : ""],
    ["part-partOfSpeech", labels.partOfSpeech[partOfSpeech]],
  ]
    .flatMap(([name, text = ""]) =>
      text === "" ? [] : `<span class="${name}">${escapeHtml(text)}</span>`,
    )
    .join(" ");
}
