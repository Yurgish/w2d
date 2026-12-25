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

const standard = {
  forward: {
    front: ["word", "partOfSpeech", "reading", "audio", "example"],
    back: ["senses", "forms", "context"],
  },
  reverse: {
    front: ["translation", "partOfSpeech"],
    back: ["word", "reading", "audio", "senses", "forms", "context"],
  },
  senses: ["translation", "definition", "examples", "exampleTranslation", "synonyms"],
};

describe("resolveLayout", () => {
  it("uses the standard preset without settings", () => {
    expect(layout({})).toEqual(standard);
  });

  it("has a minimal and a full preset", () => {
    expect(layout({ preset: "minimal" })).toEqual({
      forward: { front: ["word", "audio"], back: ["senses", "reading"] },
      reverse: { front: ["translation"], back: ["word", "audio", "senses", "reading"] },
      senses: ["translation", "examples"],
    });
    expect(layout({ preset: "full" })).toEqual({
      forward: { ...standard.forward, back: [...standard.forward.back, "notes", "image"] },
      reverse: { ...standard.reverse, back: [...standard.reverse.back, "notes", "image"] },
      senses: [
        "translation",
        "definition",
        "definitionNative",
        "examples",
        "exampleTranslation",
        "synonyms",
        "antonyms",
        "register",
      ],
    });
  });

  it.each(Object.entries(PRESETS))("follows the rules of the blocks in %s", (_, preset) => {
    expect(problems(preset)).toEqual([]);
  });

  it("replaces only the lists that are set, and keeps their order", () => {
    expect(layout({ forward: { back: ["forms", "senses"] }, senses: ["translation"] })).toEqual({
      ...standard,
      forward: { ...standard.forward, back: ["forms", "senses"] },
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
      forward: { front: ["word"], back: ["senses", "reading"] },
      senses: ["translation"],
    });
    expect(layout(settings, "en")).toMatchObject({ forward: { front: ["word", "audio"] } });
  });

  it("drops the common lists for a language with its own preset", () => {
    const settings = {
      senses: ["translation"],
      forward: { front: ["word"] },
      byLanguage: { de: { preset: "standard", senses: ["translation", "synonyms"] } },
    };

    expect(layout(settings)).toEqual({ ...standard, senses: ["translation", "synonyms"] });
  });
});

describe("CardSettings", () => {
  it("takes only main language codes and suggests the right one", () => {
    expect(problems({ byLanguage: { "en-GB": { preset: "full" } } })).toEqual([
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
