import { stripVTControlCharacters } from "node:util";
import type { Analysis } from "@w2d/core";
import { expect, it } from "vitest";
import { formatSummary } from "./format-summary.ts";

it("shows every sense with its first example", () => {
  const analysis = {
    entryType: "word",
    senses: [
      {
        partOfSpeech: "noun",
        translations: ["світло", "освітлення"],
        examples: [{ text: "Turn on the light." }, { text: "Not shown." }],
      },
      { partOfSpeech: "adjective", translations: ["легкий"], examples: [] },
    ],
  } as unknown as Analysis;

  expect(stripVTControlCharacters(formatSummary("light", analysis, "/laɪt/"))).toBe(
    [
      "light  /laɪt/  noun / adjective",
      "1. світло, освітлення",
      "   Turn on the light.",
      "2. легкий",
    ].join("\n"),
  );
});
