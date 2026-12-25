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
    front: ["word", "partOfSpeech", "reading", "audio", "example"],
    back: ["forms", "senses", "context"],
  },
  reverse: {
    front: ["translation", "partOfSpeech"],
    back: ["word", "reading", "audio", "forms", "senses", "context"],
  },
  senses: [
    "translation",
    "definition",
    "definitionNative",
    "examples",
    "exampleTranslation",
    "synonyms",
  ],
  folded: ["definitionNative"],
};

describe("resolveLayout", () => {
  it("uses the intermediate preset without settings", () => {
    expect(layout({})).toEqual(intermediate);
  });

  it("goes from the native language to the learned one with the level", () => {
    const { beginner, advanced } = PRESETS;

    expect(beginner.senses).toContain("definitionNative");
    expect(beginner.senses).not.toContain("definition");
    expect(beginner.folded).toEqual([]);

    expect(advanced.senses).toContain("definition");
    expect(advanced.senses).not.toContain("definitionNative");
    expect(advanced.senses).not.toContain("exampleTranslation");
    expect(advanced.folded).toEqual(["translation"]);
  });

  it.each(Object.entries(PRESETS))("follows the rules of the blocks in %s", (_, preset) => {
    expect(problems(preset)).toEqual([]);
  });

  it("replaces only the lists that are set, and keeps their order", () => {
    expect(layout({ forward: { back: ["forms", "senses"] }, senses: ["translation"] })).toEqual({
      ...intermediate,
      forward: { ...intermediate.forward, back: ["forms", "senses"] },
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
    expect(layout(settings, "en")).toMatchObject({ forward: { front: ["word", "audio"] } });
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

  it("folds only what can stand under a tap", () => {
    expect(problems({ folded: ["translation", "definitionNative"] })).toEqual([]);
    expect(problems({ folded: ["examples"] })).toEqual(['folded: "examples" cannot be folded']);
  });

  it("rejects unknown settings and presets", () => {
    expect(problems({ colour: "red" })).toHaveLength(1);
    expect(problems({ preset: "huge" })).toHaveLength(1);
  });
});
