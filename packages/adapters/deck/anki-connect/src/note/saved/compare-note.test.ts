import { describe, expect, it } from "vitest";
import { escapeHtml, unescapeHtml } from "#format/escape-html.ts";
import haus from "#note/fixtures/stored-v3/haus-noun.json" with { type: "json" };
import { hashFields } from "#note/text/hash-fields.ts";
import { compareNote } from "./compare-note.ts";

type Fields = Parameters<typeof compareNote>[0];

/** The note as the program would write it now, with labels in the learned language. */
const current = { ...haus, ...compared(haus).outdated };
const meta = JSON.parse(unescapeHtml(haus.W2dMeta));

function compared(fields: Fields, labels: Parameters<typeof compareNote>[1] = "learning") {
  const comparison = compareNote(fields, labels);
  if (comparison.status !== "compared") {
    throw new Error(comparison.status);
  }
  return comparison;
}

function changes(fields: Fields, labels?: Parameters<typeof compareNote>[1]) {
  const { outdated, edited } = compared(fields, labels);
  return { outdated, edited };
}

/** The note after a run of `w2d migrate`. */
function updated(fields: Fields, labels: Parameters<typeof compareNote>[1]): Fields {
  const { outdated, meta: W2dMeta } = compared(fields, labels);
  return { ...fields, ...outdated, W2dMeta };
}

function withMeta(changes: object): Fields {
  return { ...current, W2dMeta: escapeHtml(JSON.stringify({ ...meta, ...changes })) };
}

/** A note where the program itself wrote these texts, but in an older way. */
function writtenBefore(old: Fields): Fields {
  return { ...withMeta({ hashes: { ...meta.hashes, ...hashFields(old) } }), ...old };
}

describe("compareNote", () => {
  it("finds nothing in a note that is as the program would write it now", () => {
    expect(changes(current)).toEqual({
      outdated: {},
      edited: [],
    });
  });

  it("gives the new text of a field that the program wrote in an older way", () => {
    const note = writtenBefore({ Senses: "<ul><li>будинок</li></ul>" });

    expect(changes(note)).toEqual({
      outdated: { Senses: current.Senses },
      edited: [],
    });
  });

  it("finds the labels in another language than the settings want", () => {
    const { outdated, edited } = compared(current, "native");

    expect(outdated.PartOfSpeech).toBe("іменник");
    expect(outdated.Senses).toContain("іменник");
    expect(outdated).not.toHaveProperty("Word");
    expect(edited).toEqual([]);
  });

  it("leaves a field that the user has edited, and still updates the others", () => {
    const old = writtenBefore({ Notes: "old notes", Senses: "old meanings" });
    const { outdated, edited } = compared({ ...old, Senses: "old meanings and mine" });

    expect(outdated).toEqual({ Notes: current.Notes });
    expect(edited).toEqual(["Senses"]);
  });

  it("takes a field that the user has emptied or filled for an edited one", () => {
    const { outdated, edited } = compared({ ...current, Synonyms: "", Antonyms: "Hütte" });

    expect(outdated).toEqual({});
    expect(edited).toEqual(["Synonyms", "Antonyms"]);
  });

  it("does not see a difference between two ways to write an accent", () => {
    const old = writtenBefore({ Notes: "Häuser, alt" });
    const decomposed = Object.entries(old).map(([name, html]) => [name, html.normalize("NFD")]);

    expect(changes({ ...Object.fromEntries(decomposed), SenseData: current.SenseData })).toEqual({
      outdated: { Notes: current.Notes },
      edited: [],
    });
  });

  it("remembers what it writes, and keeps the rest of the meta", () => {
    const note = writtenBefore({ Senses: "old meanings" });
    const before = JSON.parse(unescapeHtml(note.W2dMeta ?? ""));
    const after = JSON.parse(unescapeHtml(compared(note, "native").meta));

    expect(after).toEqual({
      ...before,
      labels: "uk",
      hashes: { ...before.hashes, ...hashFields(compared(note, "native").outdated) },
    });
    expect(after.ipa).toEqual({ from: "wikimedia" });
  });

  it("does not take an edited field for its own in the runs that follow", () => {
    const old = writtenBefore({ Notes: "old notes", Senses: "old meanings" });
    const mine = { ...old, Senses: "my meanings" };
    const once = updated(mine, "learning");
    const twice = updated(once, "native");

    expect(once).toMatchObject({ Notes: current.Notes, Senses: "my meanings" });
    expect(changes(once)).toEqual({ outdated: {}, edited: ["Senses"] });
    expect(twice).toMatchObject({ PartOfSpeech: "іменник", Senses: "my meanings" });
    expect(changes(twice, "native")).toEqual({ outdated: {}, edited: ["Senses"] });
  });

  it("keeps the language of the labels while an edited field still has the old one", () => {
    const { meta: after } = compared({ ...current, Senses: "my meanings" }, "native");

    expect(JSON.parse(unescapeHtml(after)).labels).toBe("de");
  });

  it("does not look at what does not come from the stored data", () => {
    const note = { ...current, Reading: "mine", Context: "mine", Image: "mine", Audio: "mine" };

    expect(changes(note)).toEqual({ outdated: {}, edited: [] });
  });

  it.each([
    ["no data", { ...current, SenseData: "" }],
    ["broken data", { ...current, SenseData: "{" }],
    ["no meta", { ...current, W2dMeta: "" }],
    ["a meta without hashes", withMeta({ hashes: undefined })],
  ])("cannot read a note with %s", (_, note) => {
    expect(compareNote(note, "learning")).toEqual({ status: "unreadable" });
  });

  it("knows a note of a later version, even if it cannot read anything else in it", () => {
    const later = { ...withMeta({ v: 4, hashes: undefined }), SenseData: "in another way" };

    expect(compareNote(later, "learning")).toEqual({ status: "newer" });
  });
});
