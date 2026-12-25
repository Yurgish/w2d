import type { Labels } from "#labels/labels.types.ts";
import type { SenseData } from "#senses/sense-data.schema.ts";
import { uniqueNonEmpty } from "./unique-non-empty.ts";

export function formatPartOfSpeech(
  { entryType, senses }: Pick<SenseData, "entryType" | "senses">,
  labels: Labels,
): string {
  if (entryType !== "word") {
    return labels.entryType[entryType];
  }
  return uniqueNonEmpty(senses.map((sense) => labels.partOfSpeech[sense.partOfSpeech])).join(" / ");
}
