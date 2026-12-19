import type { Accent } from "@w2d/core";
import { describe, expect, it } from "vitest";
import agua from "#wiktionary/fixtures/agua.json" with { type: "json" };
import jablko from "#wiktionary/fixtures/jablko.json" with { type: "json" };
import manzana from "#wiktionary/fixtures/manzana.json" with { type: "json" };
import neko from "#wiktionary/fixtures/neko.json" with { type: "json" };
import record from "#wiktionary/fixtures/record.json" with { type: "json" };
import { languageHeading } from "#wiktionary/page/language-heading.ts";
import { splitSections } from "#wiktionary/page/split-sections.ts";
import { parsePronunciations } from "./parse-pronunciations.ts";

// Pages of en.wiktionary.org, CC BY-SA 4.0, cut down to headings and pronunciation.

function parse(page: { parse: { text: string } }, language: string) {
  return parsePronunciations(splitSections(page.parse.text, languageHeading(language)));
}

/** `/ˈa/ GB` */
function brief(items: readonly { ipa?: string; id?: string; accent: Accent | null }[]) {
  return items.map(({ ipa, id, accent }) =>
    [ipa ?? id, accent?.regions.join() || accent?.label].filter(Boolean).join(" "),
  );
}

describe("parsePronunciations", () => {
  it("keeps pronunciations of different parts of speech apart", () => {
    const [noun, verb, ...others] = parse(record, "en-GB");
    expect(others).toEqual([]);
    expect(noun?.partsOfSpeech).toEqual(["noun", "adjective"]);
    expect(brief(noun?.recordings ?? [])).toEqual(["en-us-record-noun.ogg US"]);
    expect(verb?.partsOfSpeech).toEqual(["verb"]);
    // Without parts such as `/ɹɪ-/` and rhymes.
    expect(brief(verb?.transcriptions ?? [])).toEqual(["/ɹɪˈkɔːd/ GB", "/ɹəˈkoɹd/ US"]);
  });

  it("reads the accent from a plain note", () => {
    const [water] = parse(agua, "pt");
    expect(brief(water?.transcriptions ?? []).slice(0, 3)).toEqual([
      "/ˈa.ɡwɐ/ BR",
      "/ˈa.ɡwɐ/ PT",
      "[ˈa.ɣwɐ] PT",
    ]);
    expect(brief(water?.recordings ?? [])).toContain("pt-br-água.ogg BR");
  });

  it("reads the accent written after the transcription", () => {
    const [apple] = parse(manzana, "es");
    expect(brief(apple?.transcriptions ?? [])).toEqual([
      "/manˈθana/ ES",
      "[mãn̟ˈθa.na] ES",
      "/manˈsana/ 419,MX,AR,CO,CL,PE",
      "[mãnˈsa.na] 419,MX,AR,CO,CL,PE",
    ]);
  });

  it("marks dialects but not other notes", () => {
    const [apple] = parse(jablko, "pl");
    expect(brief(apple?.transcriptions ?? []).slice(0, 5)).toEqual([
      "/ˈjap.kɔ/",
      "/ˈjap.wkɔ/",
      "/ˈjab.wkɔ/",
      "/ˈjab.ɫkɔ/ Middle Polish",
      "[ˈjap.kɔ] Łowicz",
    ]);
  });

  it("reads detailed transcriptions and names with any letters", () => {
    expect(parse(neko, "ja").map(({ transcriptions }) => brief(transcriptions))).toEqual([
      ["[ne̞ko̞]"],
      ["[ne̞ko̞ma̠]"],
    ]);
    expect(brief(parse(neko, "ja")[0]?.recordings ?? [])).toEqual(["LL-Q5287 (jpn)-葵心-猫.wav"]);
  });

  it("finds nothing for another language or another page layout", () => {
    expect(parse(record, "ja")).toEqual([]);
    expect(parse({ parse: { text: "<main><h2>English</h2></main>" } }, "en")).toEqual([]);
  });
});
