import type { Analysis } from "@w2d/core";
import { escapeHtml } from "./escape-html.ts";
import { uniqueNonEmpty } from "./unique-non-empty.ts";

const GENDER_LABELS: Record<NonNullable<Analysis["gender"]>, string> = {
  m: "masculine",
  f: "feminine",
  n: "neuter",
  common: "common gender",
};

/** Gender is here and not next to the part of speech, where it would hint at the article. */
export function formatForms({ gender, forms }: Analysis): string {
  const parts = [
    gender === null ? "" : GENDER_LABELS[gender],
    ...forms.map(({ name, value }) => `${name}: ${value}`),
  ];
  return escapeHtml(uniqueNonEmpty(parts).join(" · "));
}
