import { resolveLayout } from "@w2d/deck-anki-connect";
import { describe, expect, it } from "vitest";
import { Config } from "#adapters/config-file/config.schema.ts";
import { languageCards, withLanguageCards } from "./language-cards.ts";

const profile = { nativeLang: "uk", learningLang: "de" };
const parse = (cards: unknown) => Config.parse({ profile, cards }).cards;

describe("withLanguageCards", () => {
  it("replaces everything that a language had of its own", () => {
    const cards = parse({
      byLanguage: { de: { labels: "native", senses: ["translation"] }, en: { preset: "advanced" } },
    });

    expect(withLanguageCards(cards, "de-AT", { preset: "minimal" })).toEqual({
      byLanguage: { de: { preset: "minimal" }, en: { preset: "advanced" } },
    });
  });

  it("removes the settings of a language and keeps the common ones", () => {
    const cards = parse({ preset: "advanced", byLanguage: { de: { preset: "minimal" } } });

    expect(languageCards(withLanguageCards(cards, "de", undefined), "de")).toBeUndefined();
    expect(withLanguageCards(cards, "de", undefined).preset).toBe("advanced");
  });

  it("keeps the look of other languages when the file has old settings", () => {
    const cards = parse({ exampleOnFront: false });
    const saved = parse(withLanguageCards(cards, "de", { preset: "intermediate" }));

    expect(resolveLayout(saved, "en")).toEqual(resolveLayout(cards, "en"));
    expect(resolveLayout(saved, "de").forward.front).toContain("example");
  });
});
