import { describe, expect, it } from "vitest";
import { NOTE_FIELDS } from "../note/note-fields.ts";
import type { CardOptions } from "./card-options.schema.ts";
import { createVocabNoteType } from "./create-vocab-note-type.ts";

const everything: CardOptions = {
  definitionLang: "both",
  exampleTranslation: true,
  antonyms: true,
  notes: true,
};

function cards(options?: CardOptions) {
  const { templates, css } = createVocabNoteType(options);
  const [forward, reverse] = templates;
  if (!forward || !reverse) {
    throw new Error("Expected two templates");
  }
  return { forward, reverse, css };
}

describe("createVocabNoteType", () => {
  it("uses only fields that exist and closes every condition", () => {
    const known = new Set<string>([...NOTE_FIELDS, "FrontSide"]);

    for (const { front, back } of createVocabNoteType(everything).templates) {
      for (const html of [front, back]) {
        const open: string[] = [];
        for (const [, kind, name = ""] of html.matchAll(/\{\{([#^/]?)(\w+)\}\}/gu)) {
          expect(known).toContain(name);
          if (kind === "#" || kind === "^") {
            open.push(name);
          }
          if (kind === "/") {
            expect(open.pop()).toBe(name);
          }
        }
        expect(open).toEqual([]);
        expect(html).not.toContain("W2dMeta");
      }
    }
  });

  it("leaves the front of the reverse card empty without AddReverse", () => {
    expect(cards().reverse.front).toMatch(/^\{\{#AddReverse\}\}[\s\S]*\{\{\/AddReverse\}\}$/u);
  });

  it("does not give the answer away on the reverse card", () => {
    const { front } = cards(everything).reverse;

    expect(front).not.toContain("{{Word}}");
    expect(front).not.toContain("{{Examples}}");
  });

  it("shows the example before the answer by default", () => {
    const { forward } = cards();

    expect(forward.front).toContain("{{Examples}}");
    expect(forward.back).not.toContain("{{Examples}}");
  });

  it("moves the example to the answer", () => {
    const { forward } = cards({ exampleOnFront: false });

    expect(forward.front).not.toContain("{{Examples}}");
    expect(forward.back).toContain("{{Examples}}");
  });

  it.each([
    ["synonyms", "Synonyms"],
    ["antonyms", "Antonyms"],
    ["forms", "Forms"],
    ["notes", "Notes"],
  ] as const)("turns %s on and off on both cards", (option, field) => {
    const on = cards({ [option]: true });
    const off = cards({ [option]: false });

    for (const card of ["forward", "reverse"] as const) {
      expect(on[card].back).toContain(`{{${field}}}`);
      expect(off[card].back).not.toContain(`{{${field}}}`);
    }
  });

  it("shows the definition in the chosen language", () => {
    expect(cards().forward.back).not.toContain("DefinitionNative");
    // Falls back to the other language when there is no native definition.
    expect(cards({ definitionLang: "native" }).forward.back).toContain(
      "{{^DefinitionNative}}{{Definition}}{{/DefinitionNative}}",
    );

    const both = cards({ definitionLang: "both" }).forward.back;
    expect(both).toContain("{{Definition}}");
    expect(both).toContain("{{DefinitionNative}}");
  });

  it("shows example translations only when they are turned on", () => {
    const rule = ".answer .example-translation { display: block; }";

    expect(cards().css).not.toContain(rule);
    expect(cards({ exampleTranslation: true }).css).toContain(rule);
  });
});
