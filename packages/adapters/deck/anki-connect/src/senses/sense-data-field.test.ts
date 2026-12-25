import { Analysis } from "@w2d/core";
import { describe, expect, it } from "vitest";
import ordealJson from "#note/fixtures/ordeal.json" with { type: "json" };
import { readSenseData, writeSenseData } from "./sense-data-field.ts";
import { toSenseData } from "./to-sense-data.ts";

const ordeal = toSenseData(Analysis.parse(ordealJson));

describe("SenseData field", () => {
  it("gives back the same data", () => {
    expect(readSenseData(writeSenseData(ordeal))).toEqual(ordeal);
  });

  it("keeps characters that mean something in HTML and in JSON", () => {
    const data = { ...ordeal, lemma: `<b> & "R&D" \\ &lt; &amp;lt; 'x'\n` };
    const field = writeSenseData(data);

    expect(field).not.toMatch(/[<>]/u);
    expect(readSenseData(field)).toEqual(data);
    // The editor of Anki may write quotes in its own way.
    expect(readSenseData(field.replaceAll('"', "&quot;"))).toEqual(data);
  });

  it("has only what the text of a card is made of", () => {
    const field = writeSenseData(ordeal);

    for (const name of ["status", "confidence", "clarification", "reading"]) {
      expect(field).not.toContain(`"${name}"`);
    }
  });

  it("reads more meanings and examples than the AI may give now", () => {
    const [sense] = ordeal.senses;
    const examples = [...(sense?.examples ?? []), ...(sense?.examples ?? [])];
    const senses = Array.from({ length: 9 }, () => ({
      ...sense,
      examples: [...examples, ...examples],
    }));
    const field = JSON.stringify({ ...ordeal, senses });

    expect(readSenseData(field)?.senses).toEqual(senses);
  });

  it.each(["", "{", "[]", '{"lemma":"ordeal"}', "edited by hand"])(
    "reads %j as nothing",
    (text) => {
      expect(readSenseData(text)).toBeUndefined();
    },
  );
});
