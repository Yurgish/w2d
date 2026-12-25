import { describe, expect, it } from "vitest";
import { PRESETS } from "#card-layout/presets.ts";
import { createNoteType } from "./create-note-type.ts";
import type { NoteType } from "./note-type.types.ts";
import { signNoteType } from "./sign-note-type.ts";

/**
 * What each version of the templates looks like. If this test fails, the look has changed:
 * when the last version is already released, raise TEMPLATE_VERSION and add a line,
 * otherwise update the last line.
 */
const LOOKS: Record<string, string> = { 1: "e11a3e26 0d9becda 483cd98f" };

const template = { name: "Forward", front: "{{Word}}\n", back: "{{FrontSide}}" };
const noteType: NoteType = {
  name: "words2deck German",
  fields: ["Word"],
  templates: [template],
  css: ".card {\n  margin: 0;\n}\n",
};

function signature({ css }: NoteType): { version: string; hash: string } {
  const [, version = "", hash = ""] = /\/\* w2d:(\d+):([\da-f]{8}) \*\/$/u.exec(css) ?? [];
  return { version, hash };
}

const hashOf = (changed: Partial<NoteType>) =>
  signature(signNoteType({ ...noteType, ...changed })).hash;

describe("signNoteType", () => {
  it("keeps the styles and adds the version and the hash at the end", () => {
    const signed = signNoteType(noteType);

    expect(signed).toEqual({ ...noteType, css: expect.stringContaining(noteType.css.trimEnd()) });
    expect(signature(signed)).toEqual({ version: "1", hash: expect.stringMatching(/./u) });
  });

  it("does not depend on how a system ends lines", () => {
    const windows = {
      css: noteType.css.replaceAll("\n", "\r\n"),
      templates: [{ ...template, front: "{{Word}}\r\n" }],
    };

    expect(hashOf(windows)).toBe(hashOf({}));
  });

  it("notices a change of the styles and of each side", () => {
    const hashes = [
      hashOf({}),
      hashOf({ css: ".card { margin: 1em; }" }),
      hashOf({ templates: [{ ...template, front: "{{Reading}}" }] }),
      hashOf({ templates: [{ ...template, back: "{{Reading}}" }] }),
    ];

    expect(new Set(hashes).size).toBe(hashes.length);
  });

  it("has a new version for every released look", () => {
    const looks = Object.values(PRESETS).map((layout) =>
      signature(signNoteType(createNoteType(layout, "de"))),
    );

    expect(LOOKS[looks[0]?.version ?? ""]).toBe(looks.map(({ hash }) => hash).join(" "));
  });
});
