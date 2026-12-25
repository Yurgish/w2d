import { Analysis } from "@w2d/core";
import { describe, expect, it } from "vitest";
import ordealJson from "#note/fixtures/ordeal.json" with { type: "json" };
import { toSenseData } from "./to-sense-data.ts";

const ordeal = Analysis.parse(ordealJson);

describe("toSenseData", () => {
  it("keeps what the text of a card is made of, and nothing else", () => {
    expect(Object.keys(toSenseData(ordeal)).toSorted()).toEqual([
      "article",
      "entryType",
      "forms",
      "gender",
      "inputFormNote",
      "lemma",
      "literalTranslation",
      "senses",
    ]);
  });

  it("does not store a field that the AI starts to give, at any depth", () => {
    const later = {
      ...ordeal,
      frequency: 5,
      senses: ordeal.senses.map((sense) => ({
        ...sense,
        level: "B2",
        examples: sense.examples.map((example) => ({ ...example, source: "a book" })),
      })),
    };

    expect(toSenseData(later)).toEqual(toSenseData(ordeal));
  });
});
