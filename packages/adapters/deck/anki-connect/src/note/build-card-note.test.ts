import type { LookupInput } from "@w2d/core";
import { Analysis } from "@w2d/core";
import { describe, expect, it } from "vitest";
import { SenseData } from "#senses/sense-data.schema.ts";
import { readSenseData } from "#senses/sense-data-field.ts";
import { buildNote } from "./build-note.ts";
import type { NoteSettings } from "./build-note.types.ts";
import haeuserJson from "./fixtures/haeuser-inflected.json" with { type: "json" };
import { CARD_FIELDS } from "./note-fields.ts";
import { hashFields } from "./text/hash-fields.ts";

const haeuser = Analysis.parse(haeuserJson);

function fields(
  changes: Partial<Analysis> = {},
  settings: Partial<NoteSettings> = {},
  input: LookupInput = { text: "Häuser" },
) {
  const note = buildNote(
    { analysis: { ...haeuser, ...changes }, input, pronunciation: undefined },
    "by-language",
    { profile: { nativeLang: "uk", learningLangs: ["de"] }, ...settings },
  );
  if (!note.ok) {
    throw new Error(note.error.status);
  }
  return note.value.fields;
}

function pick(from: Record<string, string>, names: string[]): Record<string, string> {
  return Object.fromEntries(names.map((name) => [name, from[name] ?? ""]));
}

describe("buildNote for a note type of one language", () => {
  it("fills only fields that the note type has", () => {
    expect(CARD_FIELDS).toEqual(expect.arrayContaining(Object.keys(fields())));
  });

  it("keeps each meaning whole and the data it is made of", () => {
    const { Word, Senses, SenseData: data = "" } = fields();

    expect(Word).toBe("das Haus");
    expect(Senses).toContain("будинок, дім");
    expect(readSenseData(data)).toEqual(SenseData.parse(haeuser));
  });

  it("does not repeat the register in the notes", () => {
    const [sense] = haeuser.senses;
    const senses = sense ? [{ ...sense, register: "formal" as const }] : [];

    expect(fields({ senses }).Notes).not.toMatch(/formal|formell/u);
  });

  it("remembers the text it wrote, but not what comes from elsewhere", () => {
    const { W2dMeta, ...written } = fields();
    const { hashes } = JSON.parse(W2dMeta);

    expect(hashes).toEqual(hashFields(pick(written, Object.keys(hashes))));
    expect(Object.keys(hashes)).toEqual(expect.arrayContaining(["Word", "Forms", "Senses"]));
    for (const name of ["Reading", "Context", "Audio", "Image", "AddReverse", "ExampleMasked"]) {
      expect(hashes).not.toHaveProperty(name);
    }
  });

  it.each([
    [undefined, "uk", "Nomen", "de"],
    ["learning", "uk", "Nomen", "de"],
    ["native", "uk", "іменник", "uk"],
    // Nobody translated the labels to Polish yet.
    ["native", "pl", "noun", "en"],
    ["english", "uk", "noun", "en"],
  ] as const)("writes %s labels for a speaker of %s as %s", (labels, nativeLang, noun, code) => {
    const profile = { nativeLang, learningLangs: ["de"] };
    const { PartOfSpeech, W2dMeta } = fields({}, labels ? { profile, labels } : { profile });

    expect(PartOfSpeech).toBe(noun);
    expect(JSON.parse(W2dMeta)).toMatchObject({ v: 3, src: "de", dst: nativeLang, labels: code });
  });
});
