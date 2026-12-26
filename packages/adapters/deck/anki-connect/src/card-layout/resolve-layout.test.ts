import { describe, expect, it } from "vitest";
import { CardSettings } from "./card-settings.schema.ts";
import { PRESETS } from "./presets.ts";
import { resolveLayout } from "./resolve-layout.ts";

function layout(settings: unknown, language = "de") {
  return resolveLayout(CardSettings.parse(settings), language);
}

function problems(settings: unknown): string[] {
  const parsed = CardSettings.safeParse(settings);
  return parsed.success ? [] : parsed.error.issues.map(({ message }) => message);
}

const intermediate = {
  forward: {
    front: ["word", "partOfSpeech", "reading", "audio", "image", "example"],
    back: ["forms", "senses"],
  },
  reverse: {
    front: ["translation", "partOfSpeech"],
    back: ["word", "reading", "audio", "forms", "image", "senses"],
  },
  senses: [
    "translation",
    "definition",
    "definitionNative",
    "examples",
    "exampleTranslation",
    "synonyms",
  ],
};

describe("resolveLayout", () => {
  it("uses the intermediate preset without settings", () => {
    expect(layout({})).toEqual(intermediate);
  });

  it("goes from the native language to the learned one with the level", () => {
    const { beginner, advanced } = PRESETS;

    expect(beginner.senses).toContain("definitionNative");
    expect(beginner.senses).not.toContain("definition");

    expect(advanced.senses).toContain("definition");
    expect(advanced.senses).not.toContain("definitionNative");
    expect(advanced.senses).not.toContain("exampleTranslation");
  });

  it.each(Object.entries(PRESETS))("follows the rules of the blocks in %s", (_, preset) => {
    expect(problems(preset)).toEqual([]);
  });

  it.each(Object.entries(PRESETS))("shows a picture only next to the word in %s", (_, preset) => {
    expect(preset.forward.front).toContain("image");
    expect(preset.reverse.front).not.toContain("image");
    expect(preset.reverse.back).toContain("image");
  });

  it("replaces only the lists that are set, and keeps their order", () => {
    expect(layout({ forward: { back: ["senses", "forms"] }, senses: ["translation"] })).toEqual({
      ...intermediate,
      forward: { ...intermediate.forward, back: ["senses", "forms"] },
      senses: ["translation"],
    });
  });

  it("gives a language without its own preset the common lists", () => {
    const settings = {
      preset: "minimal",
      senses: ["translation"],
      byLanguage: { de: { forward: { front: ["word"] } } },
    };

    expect(layout(settings, "de-AT")).toMatchObject({
      forward: { front: ["word"], back: ["senses"] },
      senses: ["translation"],
    });
    expect(layout(settings, "en")).toMatchObject({
      forward: { front: ["word", "audio", "image"] },
    });
  });

  it("drops the common lists for a language with its own preset", () => {
    const settings = {
      senses: ["translation"],
      forward: { front: ["word"] },
      byLanguage: { de: { preset: "intermediate", senses: ["translation", "synonyms"] } },
    };

    expect(layout(settings)).toEqual({ ...intermediate, senses: ["translation", "synonyms"] });
  });
});

describe("CardSettings", () => {
  it("takes only main language codes and suggests the right one", () => {
    expect(problems({ byLanguage: { "en-GB": { preset: "advanced" } } })).toEqual([
      'Use "en" instead of "en-GB": all its accents have the same cards',
    ]);
  });

  it("checks the lists of a language too", () => {
    expect(problems({ byLanguage: { de: { reverse: { back: ["word"] } } } })).toEqual([
      'reverse.back: "senses" is required',
    ]);
  });

  it("checks the parts of a meaning", () => {
    expect(problems({ senses: ["definition", "definition"] })).toEqual([
      'senses: "translation" is required',
      'senses: "definition" is listed twice',
    ]);
    expect(problems({ senses: ["translation", "exampleTranslation"] })).toEqual([
      'senses: "exampleTranslation" needs "examples"',
    ]);
  });

  it("rejects unknown settings and presets", () => {
    expect(problems({ colour: "red" })).toHaveLength(1);
    expect(problems({ preset: "huge" })).toHaveLength(1);
  });
});
