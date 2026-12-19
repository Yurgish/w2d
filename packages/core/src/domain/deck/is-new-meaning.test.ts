import { expect, it } from "vitest";
import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import ordeal from "#domain/analysis/fixtures/ordeal.json" with { type: "json" };
import { isNewMeaning } from "./is-new-meaning.ts";

const analysis = ordeal as Analysis;
const [translation = ""] = analysis.senses[0]?.translations ?? [];

it("is new when no translation is in the deck", () => {
  expect(isNewMeaning(analysis, [{ senses: [["бігати", "бігти"]] }])).toBe(true);
});

it("is not new when any note has a common translation", () => {
  const existing = [{ senses: [["бігати"]] }, { senses: [["діяти"], [translation.toUpperCase()]] }];
  expect(isNewMeaning(analysis, existing)).toBe(false);
});

it("is not new when there is nothing to compare with", () => {
  expect(isNewMeaning(analysis, [])).toBe(false);
  expect(isNewMeaning(analysis, [{ senses: [] }])).toBe(false);
});
