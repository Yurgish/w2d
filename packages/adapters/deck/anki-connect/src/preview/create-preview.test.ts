import { describe, expect, it } from "vitest";
import { PRESET_IDS, PRESETS } from "#card-layout/presets.ts";
import { createPreview } from "./create-preview.ts";
import { samplesFor } from "./samples/samples-for.ts";

const page = createPreview("de");

/** The page without the cards, which have their own markup and styles. */
const frame = page.replaceAll(/<template[\s\S]*?<\/template>/gu, "");

function count(html: string, pattern: RegExp): number {
  return [...html.matchAll(pattern)].length;
}

describe("createPreview", () => {
  it("shows the question and the answer of both cards in every preset", () => {
    const words = samplesFor("de").length;

    for (const preset of PRESET_IDS) {
      expect(count(frame, new RegExp(`<h2>${preset}</h2>`, "gu"))).toBe(words);
    }
    expect(count(page, /<template shadowrootmode="open">/gu)).toBe(words * PRESET_IDS.length * 4);
  });

  it("lets the user choose the word and the background", () => {
    expect(count(frame, /<input type="radio" name="word"/gu)).toBe(samplesFor("de").length);
    expect(count(frame, /<input type="checkbox" id="dark"/gu)).toBe(1);
  });

  it("shows finished cards", () => {
    expect(page).toContain("die Bank");
    // In the learned language and, for a beginner, in the native one.
    expect(page).toContain("Nomen");
    expect(page).toContain("множина:");
    expect(page).not.toContain("{{");
    expect(page).not.toContain("[sound:");
  });

  it("shows the styles of the user", () => {
    expect(createPreview("de", { styles: ".card { color: teal; }" })).toContain(
      ".card { color: teal; }",
    );
  });

  it("shows the look of the user next to the presets", () => {
    const custom = { ...PRESETS.minimal, labels: "native" as const };

    expect(count(frame, /<h2>yours</gu)).toBe(0);
    expect(count(createPreview("de", { custom }), /<h2>yours</gu)).toBe(samplesFor("de").length);
  });

  it("needs nothing from the network", () => {
    expect(page).not.toMatch(/<(?:script|link|img|iframe)\b/u);
  });
});

describe("samplesFor", () => {
  it.each(["de", "en"])("has the hard cases in %s", (language) => {
    const samples = samplesFor(language).map(({ data }) => data);
    const parts = ({ senses }: (typeof samples)[number]) =>
      new Set(senses.map(({ partOfSpeech }) => partOfSpeech)).size;

    expect(samples.some(({ senses }) => senses.length === 1)).toBe(true);
    expect(samples.some(({ senses }) => senses.length === 4)).toBe(true);
    expect(samples.some((sample) => parts(sample) > 1)).toBe(true);
    expect(
      samples.some(
        ({ senses }) => senses.length > 1 && typeof senses[0]?.fixedPreposition === "string",
      ),
    ).toBe(true);
    expect(samples.some(({ entryType }) => entryType === "idiom")).toBe(true);
    expect(
      samples.some(({ senses }) => senses.some(({ definitionL1 }) => definitionL1 === null)),
    ).toBe(true);
  });

  it("shows English words when there are none in the language", () => {
    expect(samplesFor("ja")).toBe(samplesFor("en-GB"));
  });
});
