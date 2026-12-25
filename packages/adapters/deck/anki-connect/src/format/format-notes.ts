import type { Labels } from "#labels/labels.types.ts";
import { vocabV1 } from "#labels/vocab-v1.ts";
import type { SenseData } from "#senses/sense-data.schema.ts";
import { escapeHtml } from "./escape-html.ts";
import { uniqueNonEmpty } from "./unique-non-empty.ts";

type NoteData = Pick<SenseData, "literalTranslation" | "inputFormNote">;

export function formatNotes(data: NoteData, labels: Labels): string {
  return formatLines(describeWord(data, labels));
}

/** The old note type has no other place for the register and the domain. */
export function formatOldNotes(data: NoteData & Pick<SenseData, "senses">): string {
  return formatLines([
    ...data.senses.map(({ register }) => (register === "neutral" ? "" : register)),
    ...data.senses.map(({ domain }) => domain ?? ""),
    ...describeWord(data, vocabV1),
  ]);
}

function describeWord({ literalTranslation, inputFormNote }: NoteData, labels: Labels): string[] {
  return [
    literalTranslation ? `${labels.literally} ${literalTranslation}` : "",
    inputFormNote ?? "",
  ];
}

function formatLines(lines: readonly string[]): string {
  return uniqueNonEmpty(lines).map(escapeHtml).join("<br>");
}
