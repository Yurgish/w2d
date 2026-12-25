import { Analysis } from "@w2d/core";
import { describe, expect, it } from "vitest";
import ordealJson from "#note/fixtures/ordeal.json" with { type: "json" };
import { SenseData } from "./sense-data.schema.ts";
import { readSenseData, writeSenseData } from "./sense-data-field.ts";

const ordeal = Analysis.parse(ordealJson);

describe("SenseData field", () => {
  it("gives back the same data", () => {
    expect(readSenseData(writeSenseData(ordeal))).toEqual(SenseData.parse(ordeal));
  });

  it("keeps characters that mean something in HTML and in JSON", () => {
    const data = { ...SenseData.parse(ordeal), lemma: `<b> & "R&D" \\ &lt; &amp;lt; 'x'\n` };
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

  it.each(["", "{", "[]", '{"lemma":"ordeal"}', "edited by hand"])(
    "reads %j as nothing",
    (text) => {
      expect(readSenseData(text)).toBeUndefined();
    },
  );
});
