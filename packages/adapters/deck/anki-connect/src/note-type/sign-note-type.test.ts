import { describe, expect, it } from "vitest";
import { PRESETS } from "#card-layout/presets.ts";
import { createNoteType } from "./create-note-type.ts";
import type { NoteType } from "./note-type.types.ts";
import { signNoteType } from "./sign-note-type.ts";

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

  // It fails when the look has changed. If this version is already released, raise
  // TEMPLATE_VERSION first; then `vitest run -u` in this package writes the new hashes.
  it("has a new version for every released look", () => {
    const looks = Object.values(PRESETS).map((layout) => {
      const { version, hash } = signature(signNoteType(createNoteType(layout, "de")));
      return `${version}:${hash}`;
    });

    expect(looks).toMatchInlineSnapshot(`
      [
        "1:0388b14c",
        "1:6f02ac8f",
        "1:26c5dc3d",
        "1:04f20b48",
      ]
    `);
  });
});
