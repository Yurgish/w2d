import { resolveLayout } from "@w2d/deck-anki-connect";
import { describe, expect, it } from "vitest";
import { Config } from "#adapters/config-file/config.schema.ts";
import { choosePreset, languageCards, withLanguageCards } from "./language-cards.ts";

const profile = { nativeLang: "uk", learningLang: "de" };
const parse = (cards: unknown) => Config.parse({ profile, cards }).cards;

describe("withLanguageCards", () => {
  it("replaces the lists of a language with a preset, but not its labels", () => {
    const cards = parse({
      byLanguage: { de: { labels: "native", senses: ["translation"] }, en: { preset: "full" } },
    });
    const own = choosePreset(languageCards(cards, "de-AT"), "minimal");

    expect(withLanguageCards(cards, "de-AT", own)).toEqual({
      byLanguage: { de: { labels: "native", preset: "minimal" }, en: { preset: "full" } },
    });
  });

  it("removes the settings of a language and keeps the common ones", () => {
    const cards = parse({ preset: "full", byLanguage: { de: { preset: "minimal" } } });

    expect(languageCards(withLanguageCards(cards, "de", undefined), "de")).toBeUndefined();
    expect(withLanguageCards(cards, "de", undefined).preset).toBe("full");
  });

  it("keeps the look of other languages when the file has old settings", () => {
    const cards = parse({ exampleOnFront: false });
    const saved = parse(withLanguageCards(cards, "de", choosePreset(undefined, "full")));

    expect(resolveLayout(saved, "en")).toEqual(resolveLayout(cards, "en"));
    expect(resolveLayout(saved, "de").forward.front).toContain("example");
  });
});
