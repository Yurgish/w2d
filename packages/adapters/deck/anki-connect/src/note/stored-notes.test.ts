import { primaryLanguage } from "@w2d/core";
import { describe, expect, it } from "vitest";
import { escapeHtml, unescapeHtml } from "#format/escape-html.ts";
import { labelsFor } from "#labels/labels-for.ts";
import { readSenseData } from "#senses/sense-data-field.ts";
import apply from "./fixtures/stored-v3/apply-prepositions.json" with { type: "json" };
import bank from "./fixtures/stored-v3/bank-no-native-definition.json" with { type: "json" };
import haus from "./fixtures/stored-v3/haus-noun.json" with { type: "json" };
import idiom from "./fixtures/stored-v3/idiom-native-labels.json" with { type: "json" };
import light from "./fixtures/stored-v3/light-parts-of-speech.json" with { type: "json" };
import special from "./fixtures/stored-v3/r-and-d-special-characters.json" with { type: "json" };
import { buildTextFields } from "./text/build-text-fields.ts";

/**
 * Such notes are in the collections of users. Never change the files in `fixtures/stored-v3`,
 * and never remove one: a new format of notes gets its own files.
 */
const STORED = [
  { fields: light, translations: ["світло", "легкий", "запалювати", "освітлювати"] },
  { fields: apply, translations: ["подавати заяву", "стосуватися"] },
  { fields: idiom, translations: ["розрядити обстановку"] },
  { fields: bank, translations: ["берег", "банк"] },
  { fields: haus, translations: ["будинок, дім"] },
  { fields: special, translations: ["дослідження & розробки"] },
];

describe.each(STORED)("the stored note $fields.Word", ({ fields, translations }) => {
  const data = readSenseData(fields.SenseData);
  const { src, labels, hashes } = JSON.parse(unescapeHtml(fields.W2dMeta));

  it("can be read", () => {
    expect(data?.senses.map((sense) => sense.translations.join(", "))).toEqual(translations);
  });

  it("gives all its text fields again", () => {
    if (!data) {
      throw new Error("The note cannot be read");
    }
    const built: Record<string, string> = buildTextFields(data, {
      language: primaryLanguage(src),
      labels: labelsFor(labels),
    });

    // Not the exact HTML: it may change, but nothing may get lost.
    const written = Object.entries(fields).filter(([name, html]) => name in hashes && html !== "");
    expect(written.map(([name]) => name)).toContain("Senses");
    for (const [name] of written) {
      expect(built[name], name).toBeTruthy();
    }
    for (const translation of translations) {
      expect(built.Senses).toContain(escapeHtml(translation));
    }
  });
});
