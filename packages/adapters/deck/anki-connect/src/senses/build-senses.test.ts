import type { Sense } from "@w2d/core";
import { Analysis } from "@w2d/core";
import { describe, expect, it } from "vitest";
import { labelsFor } from "#labels/labels-for.ts";
import haeuser from "#note/fixtures/haeuser-inflected.json" with { type: "json" };
import { buildSenses } from "./build-senses.ts";
import { SenseData } from "./sense-data.schema.ts";
import { SENSE_PARTS } from "./sense-parts.ts";

const house = Analysis.parse(haeuser).senses[0] as Sense;
const rich: Sense = {
  ...house,
  antonyms: ["Hütte"],
  register: "informal",
  domain: "Architektur",
};

function build(...senses: Sense[]): string {
  return buildSenses({ senses }, labelsFor("de"));
}

function count(html: string, text: string): number {
  return html.split(text).length - 1;
}

describe("buildSenses", () => {
  it("writes every part, because the styles choose what is shown", () => {
    const html = build(rich);

    for (const text of [
      "будинок, дім",
      "Ein Gebäude, in dem Menschen wohnen.",
      "Будівля, у якій живуть люди.",
      "Das <b>Haus</b> ist sehr alt.",
      "Будинок дуже старий.",
      "Gebäude",
      "Hütte",
      "umgangssprachlich · Architektur",
    ]) {
      expect(html).toContain(text);
    }
    for (const { id } of SENSE_PARTS) {
      expect(html).toContain(`class="part-${id}"`);
    }
  });

  it("marks meanings with different parts of speech, and always writes them", () => {
    const verb: Sense = { ...house, partOfSpeech: "verb" };
    const label = '<span class="part-partOfSpeech">Nomen</span>';

    expect(build(house, verb)).toContain('class="senses mixed-pos"');
    expect(build(house, house)).toContain('class="senses"');
    expect(build(house)).toContain('class="senses"');
    expect(count(build(house, house), label)).toBe(2);
  });

  it("writes the preposition beside the translation of its meaning", () => {
    const html = build({ ...house, fixedPreposition: "auf" }, house);
    const [, first = "", second = ""] = html.split('<div class="sense-head"');

    expect(first).toContain('<span class="part-preposition">+ auf</span>');
    expect(second).not.toContain("part-preposition");
  });

  it("keeps the example of each meaning inside that meaning", () => {
    const senses = ["eins", "zwei", "drei", "vier"].map((text) => ({
      ...house,
      translations: [`translation ${text}`],
      examples: [{ text: `example ${text}`, translation: "", targetParts: [] }],
    }));
    const bodies = build(...senses)
      .split('<div class="sense-body">')
      .slice(1);

    expect(bodies).toHaveLength(4);
    for (const [index, text] of ["eins", "zwei", "drei", "vier"].entries()) {
      expect(bodies[index]).toContain(`translation ${text}`);
      expect(bodies[index]).toContain(`example ${text}`);
    }
  });

  it("marks a meaning without a definition in the native language", () => {
    expect(build(house)).not.toContain("no-native");
    expect(build({ ...house, definitionL1: null })).toContain('class="sense no-native"');
  });

  it("opens the native definition with a tap on the usual one, if there is a native one", () => {
    const usual = "Ein Gebäude, in dem Menschen wohnen.";

    expect(build(house)).toContain(
      `<details class="part-definition" dir="auto"><summary>${usual}</summary></details>` +
        '<div class="part-definitionNative"',
    );
    expect(build({ ...house, definitionL1: null })).toContain(
      `<div class="part-definition" dir="auto">${usual}</div>`,
    );
  });

  it("leaves out the parts that have nothing to show", () => {
    const html = build({ ...house, synonyms: [], examples: [] });

    expect(html).not.toContain("part-synonyms");
    expect(html).not.toContain("part-antonyms");
    expect(html).not.toContain("part-register");
    expect(html).not.toContain("part-examples");
  });

  it("closes every tag and escapes the text of the AI", () => {
    const html = build({ ...rich, definition: "a < b", synonyms: ["R&D"], domain: "<i>" });

    expect(html).toContain("a &lt; b");
    expect(html).toContain("R&amp;D");
    expect(html).toContain("&lt;i&gt;");
    expect(count(html, "<div")).toBe(count(html, "</div>"));
    expect(count(html, "<details")).toBe(count(html, "</details>"));
  });
});

describe("SenseData", () => {
  it("keeps what the text of a card is made of, and nothing else", () => {
    expect(Object.keys(SenseData.parse(haeuser)).toSorted()).toEqual([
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
});
