import { expect, it } from "vitest";
import { createSources } from "./create-sources.ts";

it.each([
  ["the common list", { sources: ["wikimedia"], sourcesByLanguage: {} }, 1],
  ["nothing when it is empty", { sources: [], sourcesByLanguage: {} }, 0],
  ["the list of the language", { sources: ["wikimedia"], sourcesByLanguage: { en: [] } }, 0],
  [
    "the list of the region",
    { sources: [], sourcesByLanguage: { en: [], "en-GB": ["wikimedia"] } },
    1,
  ],
] as const)("uses %s", (_name, { sources, sourcesByLanguage }, count) => {
  const settings = {
    sources: [...sources],
    sourcesByLanguage: structuredClone(sourcesByLanguage) as Record<string, "wikimedia"[]>,
    transcription: "simple" as const,
    wikimedia: {},
  };
  expect(createSources(settings, "en-GB", undefined)).toHaveLength(count);
});
