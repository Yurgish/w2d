import type { Sense } from "@w2d/core";
import { describe, expect, it } from "vitest";
import { labelsFor } from "#labels/labels-for.ts";
import haeuser from "#note/fixtures/haeuser-inflected.json" with { type: "json" };
import ordeal from "#note/fixtures/ordeal.json" with { type: "json" };
import { SenseData } from "#senses/sense-data.schema.ts";
import { buildTextFields } from "./build-text-fields.ts";

const house = SenseData.parse(haeuser);
const trial = SenseData.parse(ordeal);

function sense(changes: Partial<Sense>): Sense {
  return { ...(trial.senses[0] as Sense), ...changes };
}

function build(changes: Partial<SenseData>, language = "en", labels = language) {
  return buildTextFields({ ...trial, ...changes }, { language, labels: labelsFor(labels) });
}

describe("buildTextFields", () => {
  it("writes the labels of a German noun in German", () => {
    expect(buildTextFields(house, { language: "de", labels: labelsFor("de") })).toMatchObject({
      Word: "das Haus",
      PartOfSpeech: "Nomen",
      Forms: "Neutrum · Plural: Häuser",
      Translation: "будинок, дім",
      Notes: "Häuser — множина від Haus",
      Senses: expect.stringContaining("Das <b>Haus</b> ist sehr alt."),
    });
  });

  it("can write them in the native language", () => {
    expect(build({ entryType: "idiom" }, "en", "uk").PartOfSpeech).toBe("ідіома");
  });

  it("puts to before an English verb, but not before a German one", () => {
    const verb = { lemma: "run", senses: [sense({ partOfSpeech: "verb" })] };

    expect(build(verb, "en").Word).toBe("to run");
    expect(build(verb, "de").Word).toBe("run");
  });

  it("names each part of speech once", () => {
    const senses = (["noun", "verb", "noun"] as const).map((partOfSpeech) =>
      sense({ partOfSpeech }),
    );

    expect(build({ senses }).PartOfSpeech).toBe("noun / verb");
  });

  it("leaves the register and the field of use to the meanings", () => {
    const fields = build({
      literalTranslation: "зламати лід",
      senses: [sense({ register: "informal", domain: "medicine" })],
    });

    expect(fields.Notes).toBe("literally: зламати лід");
    expect(fields.Senses).toContain("informal · medicine");
  });

  it("does not build what does not come from this data", () => {
    const names = Object.keys(build({}));

    for (const name of ["Reading", "Context", "Audio", "AudioSource", "Image", "W2dMeta"]) {
      expect(names).not.toContain(name);
    }
  });
});
