import { describe, expect, it } from "vitest";
import { formLabel } from "./form-label.ts";
import { labelLanguage, labelsFor } from "./labels-for.ts";

describe("labelsFor", () => {
  it.each([
    ["en", "noun", "masculine", "informal", "idiom"],
    ["de", "Nomen", "Maskulinum", "umgangssprachlich", "Redewendung"],
    ["uk", "іменник", "чоловічий рід", "розмовне", "ідіома"],
  ])("names things in %s", (language, noun, masculine, informal, idiom) => {
    const labels = labelsFor(language);

    expect(labels.partOfSpeech.noun).toBe(noun);
    expect(labels.gender.m).toBe(masculine);
    expect(labels.register.informal).toBe(informal);
    expect(labels.entryType.idiom).toBe(idiom);
  });

  it("does not depend on the accent", () => {
    expect(labelsFor("de-AT")).toBe(labelsFor("de"));
  });

  it("uses English for a language without labels", () => {
    expect(labelsFor("ja").partOfSpeech.verb).toBe("verb");
    expect(labelLanguage("ja")).toBe("en");
    expect(labelLanguage("de-AT")).toBe("de");
  });
});

describe("formLabel", () => {
  it("translates the usual names of forms, however the AI writes them", () => {
    expect(formLabel("plural", labelsFor("uk"))).toBe("множина");
    expect(formLabel("Past Participle", labelsFor("de"))).toBe("Partizip II");
  });

  it("keeps a name it does not know", () => {
    expect(formLabel("vocative", labelsFor("de"))).toBe("vocative");
  });
});
