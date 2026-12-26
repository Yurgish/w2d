import { describe, expect, it } from "vitest";
import { PRESETS } from "./presets.ts";
import { resolveLayout } from "./resolve-layout.ts";
import { SavedCardSettings } from "./saved-card-settings.schema.ts";

const layout = (saved: unknown) => resolveLayout(SavedCardSettings.parse(saved), "de");
const isAccepted = (saved: unknown) => SavedCardSettings.safeParse(saved).success;

const { forward, reverse } = PRESETS.intermediate;
/** The cards of the older versions had only one definition. */
const old = {
  ...PRESETS.intermediate,
  senses: ["translation", "definition", "examples", "exampleTranslation", "synonyms"],
};

describe("SavedCardSettings", () => {
  it("leaves new settings as they are", () => {
    const settings = {
      preset: "minimal",
      labels: "native",
      byLanguage: { de: { preset: "advanced" } },
    };

    expect(SavedCardSettings.parse(settings)).toEqual(settings);
    expect(SavedCardSettings.parse({})).toEqual({});
  });

  it("shows one definition, as before, when the old settings say so", () => {
    const same = { definitionLang: "learning", exampleOnFront: true, synonyms: true, forms: true };

    expect(layout(same)).toEqual(old);
  });

  it.each([
    [{ exampleOnFront: false }, "example"],
    [{ forms: false }, "forms"],
  ])("removes the block that %j turned off", (flags, id) => {
    const { forward: own, reverse: reversed, senses } = layout(flags);

    expect([own.front, own.back, reversed.back].flat()).toEqual(
      [forward.front, forward.back, reverse.back].flat().filter((block) => block !== id),
    );
    expect(senses).toEqual(old.senses);
  });

  it("adds the notes to both answers", () => {
    expect(layout({ notes: true })).toEqual({
      ...old,
      forward: { ...forward, back: ["forms", "senses", "context", "image", "notes"] },
      reverse: {
        ...reverse,
        back: ["word", "reading", "audio", "forms", "senses", "context", "image", "notes"],
      },
    });
  });

  it.each([
    [{ synonyms: false }, ["translation", "definition", "examples", "exampleTranslation"]],
    [{ exampleTranslation: false }, ["translation", "definition", "examples", "synonyms"]],
    [
      { antonyms: true },
      ["translation", "definition", "examples", "exampleTranslation", "synonyms", "antonyms"],
    ],
    [
      { definitionLang: "native" },
      ["translation", "definitionNative", "examples", "exampleTranslation", "synonyms"],
    ],
    [
      { definitionLang: "both" },
      [
        "translation",
        "definition",
        "definitionNative",
        "examples",
        "exampleTranslation",
        "synonyms",
      ],
    ],
  ])("translates %j to the parts of a meaning", (flags, senses) => {
    expect(layout(flags)).toEqual({ ...old, senses });
  });

  it("lets the new lists win, one by one", () => {
    const mixed = {
      synonyms: false,
      forms: false,
      senses: ["translation", "synonyms"],
      forward: { front: ["word"] },
    };

    expect(layout(mixed)).toMatchObject({
      forward: { front: ["word"], back: ["senses", "context", "image"] },
      senses: ["translation", "synonyms"],
    });
  });

  it("forgets the old settings when there is a preset", () => {
    expect(layout({ preset: "minimal", antonyms: true })).toEqual(PRESETS.minimal);
  });

  it("still reports what it does not know", () => {
    expect(isAccepted({ synonym: true })).toBe(false);
    expect(isAccepted({ synonyms: "yes" })).toBe(false);
    expect(isAccepted({ forward: { front: ["audio"] } })).toBe(false);
  });
});
