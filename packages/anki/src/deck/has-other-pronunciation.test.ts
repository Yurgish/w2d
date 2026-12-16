import { expect, it } from "vitest";
import { hasOtherPronunciation } from "./has-other-pronunciation.ts";

const bow = { ownIpas: ["/baʊ/"], otherIpas: ["/boʊ/", "[boʊ̯]"] };

it.each([
  ["another one", "/boʊ/", true],
  ["another one in two styles", "/boʊ/ [boʊ̯]", true],
  ["the same one", "/baʊ/", false],
  ["both", "/boʊ/ · /baʊ/", false],
  ["one that the dictionary does not have", "/bəʊ/", false],
  ["none", "", false],
])("compares with a note that has %s", (_name, Reading, expected) => {
  expect(hasOtherPronunciation({ fields: { Reading } }, bow)).toBe(expected);
});

it("is false for a note without the field", () => {
  expect(hasOtherPronunciation({ fields: {} }, bow)).toBe(false);
});
