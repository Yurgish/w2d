import { stripVTControlCharacters } from "node:util";
import { expect, it } from "vitest";
import { formatMixedLines, formatPreview } from "./format-formatted.ts";

it("shows the first words and how many more there are", () => {
  const words = Array.from({ length: 12 }, (_, index) => ({ text: `word${index}` }));
  const text = stripVTControlCharacters(formatPreview(words));
  expect(text).toContain("The AI found 12 words:");
  expect(text).toContain("word9");
  expect(text).not.toContain("word10");
  expect(text).toContain("…and 2 more");
});

it("names a few mixed lines", () => {
  expect(formatMixedLines([3])).toBe("Some lines look like several words: line 3");
  expect(formatMixedLines([3, 7, 12, 20, 21])).toBe(
    "Some lines look like several words: lines 3, 7, 12 and 2 more",
  );
});
