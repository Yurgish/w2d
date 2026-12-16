import { stripVTControlCharacters } from "node:util";
import type { AudioFile, Chosen, WordPronunciation } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { expect, it } from "vitest";
import { formatPronunciation } from "./format-pronunciation.ts";

const chosen: Chosen<string> = { value: "/a/", source: "a", accent: "UK", substitutions: [] };
const audio = { ...chosen, value: {} as AudioFile };

function format(pronunciation: WordPronunciation) {
  return formatPronunciation(pronunciation).map(stripVTControlCharacters);
}

it("says nothing when everything is as wanted", () => {
  expect(format({ transcription: ok(chosen), audio: ok(audio) })).toEqual([]);
});

it("names what was taken instead", () => {
  expect(
    format({
      transcription: ok({
        ...chosen,
        accent: null,
        substitutions: ["other_transcription"],
      }),
      audio: ok({ ...audio, substitutions: ["other_accent"] }),
    }),
  ).toEqual(["Transcription: another style", "Audio: another accent (UK)"]);
});

it("explains what is missing", () => {
  expect(format({ transcription: err("ambiguous"), audio: err("source_failed") })).toEqual([
    "Transcription: skipped, the word has several pronunciations",
    "Audio: skipped, the source did not answer",
  ]);
});
