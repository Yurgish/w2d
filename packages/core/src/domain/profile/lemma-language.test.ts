import { expect, it } from "vitest";
import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import bank from "#domain/analysis/fixtures/bank-context.json" with { type: "json" };
import { lemmaLanguage } from "./lemma-language.ts";

const profile = { nativeLang: "uk", learningLangs: ["en-GB", "de"] };

it.each([
  ["en", "en-GB"],
  ["de", "de"],
  ["uk-UA", "en-GB"],
  ["fr", "fr"],
])("for an input in %s gives %s", (detectedLanguage, expected) => {
  const analysis = { ...bank, detectedLanguage } as Analysis;
  expect(lemmaLanguage(analysis, "uk", profile)).toBe(expected);
});
