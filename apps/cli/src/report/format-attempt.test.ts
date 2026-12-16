import { stripVTControlCharacters } from "node:util";
import { expect, it } from "vitest";
import type { Attempt } from "../log/attempt.schema.ts";
import { stubAttempt } from "../log/stub-attempt.ts";
import { formatAttempt } from "./format-attempt.ts";

function format(changes: Partial<Attempt>): string[] {
  return stripVTControlCharacters(formatAttempt(stubAttempt(changes))).split("\n");
}

it("shows all pronunciations when none was chosen", () => {
  const accent = { label: "US", regions: ["US"] };
  const lines = format({
    lookups: [
      {
        source: "wikimedia",
        lemma: "bow",
        language: "en",
        entry: {
          isComplete: false,
          pronunciations: [
            {
              partsOfSpeech: ["noun"],
              transcriptions: [{ ipa: "/boʊ/", accent }],
              recordings: [{ id: "bow.ogg", accent: null }],
            },
            {
              partsOfSpeech: [],
              transcriptions: [{ ipa: "/baʊ/", accent: null }],
              recordings: [],
            },
          ],
        },
      },
    ],
    result: {
      status: "added",
      word: "bow",
      deck: "English",
      pronunciation: {
        transcription: { missing: "ambiguous" },
        audio: { source: "wikimedia", accent: "UK", substitutions: ["other_accent"] },
      },
    },
  });
  expect(lines[0]).toMatch(/^bow · 2026-12-16 \d\d:\d\d · added to English$/u);
  expect(lines.slice(1)).toEqual([
    "  AI: gemini, flash, 0 requests",
    '  Pronunciation of "bow": wanted en, simple',
    "      wikimedia: noun; /boʊ/ (US); bow.ogg",
    "      wikimedia: any part of speech; /baʊ/; no recording",
    "      wikimedia: a part of the source did not answer",
    "  Transcription: skipped, the word has several pronunciations",
    "  Audio: from wikimedia, UK, another accent",
  ]);
});

it("shows why the word was not added", () => {
  const lines = format({
    context: "Take a bow",
    ai: [{ problem: "line 1\nline 2" }, { error: { code: "unavailable", message: "timeout" } }],
    questions: [{ question: "Add one more note?", answer: "cancelled" }],
    duplicates: [[["лук"], ["уклін", "поклін"]]],
    result: { status: "failed", code: "cancelled", message: "Cancelled, nothing was added" },
  });
  expect(lines[0]).toContain("not added");
  expect(lines.slice(1)).toEqual([
    "  Reason:",
    "      Cancelled, nothing was added",
    "  Context: Take a bow",
    "  AI: gemini, flash, 2 requests",
    "      wrong answer: line 1",
    "      line 2",
    "      failed: timeout",
    "  Asked: Add one more note? Answer: cancelled",
    "  Already in the deck: лук; уклін, поклін",
  ]);
});

it("tells a replaced note from an added one", () => {
  expect(format({ replaced: [{ id: 7, fields: {}, tags: [] }] })[0]).toContain(
    "replaced in English",
  );
});

it("says why nobody looked for the pronunciation", () => {
  expect(format({}).at(-1)).toBe("  Pronunciation: not looked up, this is a whole sentence");
  const settings = { ...stubAttempt().settings, sources: [] };
  expect(format({ settings }).at(-1)).toBe("  Pronunciation: not looked up, it is turned off");
});

it.each([
  ["GB", "another accent, to match the recording"],
  ["AU", "another accent"],
])("explains the accent of the transcription for a recording from %s", (region, reason) => {
  const uk = { label: "UK", regions: ["GB"] };
  const other = { source: "wikimedia", accent: "UK", substitutions: ["other_accent" as const] };
  const lines = format({
    lookups: [
      {
        source: "wikimedia",
        lemma: "bow",
        language: "en",
        entry: {
          isComplete: true,
          pronunciations: [
            {
              partsOfSpeech: ["noun"],
              transcriptions: [{ ipa: "/bəʊ/", accent: uk }],
              recordings: [{ id: "bow.ogg", accent: { label: "Local", regions: [region] } }],
            },
          ],
        },
      },
    ],
    downloads: [{ source: "wikimedia", id: "bow.ogg" }],
    result: {
      status: "added",
      word: "bow",
      deck: "English",
      pronunciation: { transcription: { ...other, ipa: "/bəʊ/" }, audio: other },
    },
  });
  expect(lines).toContain(`  Transcription: /bəʊ/ from wikimedia, UK, ${reason}`);
});
