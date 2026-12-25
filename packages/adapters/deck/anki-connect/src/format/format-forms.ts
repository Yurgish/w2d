import { formLabel } from "#labels/form-label.ts";
import type { Labels } from "#labels/labels.types.ts";
import type { SenseData } from "#senses/sense-data.schema.ts";
import { escapeHtml } from "./escape-html.ts";
import { uniqueNonEmpty } from "./unique-non-empty.ts";

/** Gender is here and not next to the part of speech, where it would hint at the article. */
export function formatForms(
  { gender, forms }: Pick<SenseData, "gender" | "forms">,
  labels: Labels,
): string {
  const parts = [
    gender === null ? "" : labels.gender[gender],
    ...forms.map(({ name, value }) => `${formLabel(name, labels)}: ${value}`),
  ];
  return escapeHtml(uniqueNonEmpty(parts).join(" · "));
}
