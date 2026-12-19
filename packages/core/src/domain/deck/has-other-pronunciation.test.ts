import { expect, it } from "vitest";
import { hasOtherPronunciation } from "./has-other-pronunciation.ts";

const bow = { ownIpas: ["/baʊ/"], otherIpas: ["/boʊ/", "[boʊ̯]"] };

it.each([
  ["another one", ["/boʊ/"], true],
  ["another one in two styles", ["/boʊ/", "[boʊ̯]"], true],
  ["the same one", ["/baʊ/"], false],
  ["both", ["/boʊ/", "/baʊ/"], false],
  ["one that the dictionary does not have", ["/bəʊ/"], false],
  ["none", [], false],
])("compares with a note that has %s", (_name, transcriptions, expected) => {
  expect(hasOtherPronunciation({ transcriptions }, bow)).toBe(expected);
});
