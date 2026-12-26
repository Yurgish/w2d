import { describe, expect, it } from "vitest";
import { Config } from "#adapters/config-file/config.schema.ts";
import { createDeckSettings } from "./create-deck-settings.ts";

function settings(cards: unknown, learningLang = "de") {
  return createDeckSettings(Config.parse({ profile: { nativeLang: "uk", learningLang }, cards }));
}

describe("createDeckSettings", () => {
  it("gives each language its own note type", () => {
    expect(settings({}).noteType.name).toBe("words2deck German");
    expect(settings({}, "en-GB").noteType.name).toBe("words2deck English");
  });

  it("uses the settings of the language that the user learns", () => {
    const cards = {
      byLanguage: { de: { labels: "native", forward: { front: ["word", "forms"] } } },
    };

    expect(settings(cards).labels).toBe("native");
    expect(settings(cards).noteType.templates[0]?.front).toContain("{{Forms}}");
    expect(settings(cards, "en").labels).toBe("learning");
    expect(settings(cards, "en").noteType.templates[0]?.front).not.toContain("{{Forms}}");
  });

  it("works with the settings of an older version", () => {
    expect(settings({ exampleOnFront: false }).noteType.templates[0]?.front).not.toContain(
      "{{Examples}}",
    );
  });
});
