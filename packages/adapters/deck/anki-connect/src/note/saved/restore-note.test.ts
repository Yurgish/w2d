import { describe, expect, it } from "vitest";
import { escapeHtml, unescapeHtml } from "#format/escape-html.ts";
import haus from "#note/fixtures/stored-v3/haus-noun.json" with { type: "json" };
import { hashFields } from "#note/text/hash-fields.ts";
import { compareNote } from "./compare-note.ts";
import { restoreNote } from "./restore-note.ts";

type Fields = Readonly<Record<string, string>>;

/** What a run with labels in another language changes in the note. */
function migrated(before: Fields) {
  const compared = compareNote(before, "native");
  if (compared.status !== "compared") {
    throw new Error(compared.status);
  }
  const next: Fields = { ...compared.outdated, W2dMeta: compared.meta };
  const old = Object.fromEntries(Object.keys(next).map((name) => [name, before[name] ?? ""]));
  return { after: { ...before, ...next }, backup: { old, written: hashFields(next) } };
}

const { after, backup } = migrated(haus);

describe("restoreNote", () => {
  it("brings back everything that the run changed", () => {
    const { next, changedLater } = restoreNote(after, backup);

    expect({ ...after, ...next }).toEqual(haus);
    expect(changedLater).toEqual([]);
  });

  it("has nothing to do the second time", () => {
    expect(restoreNote(haus, backup)).toEqual({ next: {}, changedLater: [] });
  });

  it("leaves a field that was changed after the run, and keeps seeing it as an edit", () => {
    const mine = { ...after, Senses: "mine" };
    const { next, changedLater } = restoreNote(mine, backup);
    const restored = { ...mine, ...next };

    expect(restored).toMatchObject({ PartOfSpeech: haus.PartOfSpeech, Senses: "mine" });
    expect(changedLater).toEqual(["Senses"]);
    expect(compareNote(restored, "native")).toMatchObject({
      outdated: { PartOfSpeech: "іменник" },
      edited: ["Senses"],
    });
  });

  it("leaves what a later run wrote in the meta about other fields", () => {
    const meta = JSON.parse(unescapeHtml(after.W2dMeta ?? ""));
    const later = { ...meta, hashes: { ...meta.hashes, Word: "later" } };
    const { next } = restoreNote({ ...after, W2dMeta: escapeHtml(JSON.stringify(later)) }, backup);

    expect(next.PartOfSpeech).toBe(haus.PartOfSpeech);
    expect(JSON.parse(unescapeHtml(next.W2dMeta ?? "")).hashes).toEqual({
      ...later.hashes,
      ...hashFields({
        PartOfSpeech: haus.PartOfSpeech,
        Forms: haus.Forms,
        Senses: haus.Senses,
      }),
    });
  });
});
