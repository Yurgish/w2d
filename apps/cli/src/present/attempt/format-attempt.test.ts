import { stripVTControlCharacters } from "node:util";
import { expect, it } from "vitest";
import type { Attempt } from "#adapters/attempt-log/attempt.schema.ts";
import { stubAttempt, stubNote } from "#testing/stub-attempt.ts";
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
      status: "finished",
      notes: [
        stubNote({
          pronunciation: {
            transcription: { missing: "ambiguous" },
            audio: { source: "wikimedia", accent: "UK", substitutions: ["other_accent"] },
          },
        }),
      ],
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
    ai: [
      { purpose: "analysis", problem: "line 1\nline 2" },
      { purpose: "analysis", error: { code: "unavailable", message: "timeout" } },
    ],
    questions: [{ kind: "duplicate", word: "bow", answer: { refused: "cancelled" } }],
    duplicates: [[["лук"], ["уклін", "поклін"]]],
    result: {
      status: "failed",
      error: { code: "cancelled", detail: "Cancelled, nothing was added" },
    },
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
    '  Asked: What to do with another "bow"? Answer: cancelled',
    "  Already in the deck: лук; уклін, поклін",
  ]);
});

it("tells a replaced note from an added one", () => {
  const result = { status: "finished" as const, notes: [stubNote({ status: "replaced" })] };
  expect(format({ result })[0]).toContain("replaced in English");
});

it("shows every card and how the AI told their pronunciations apart", () => {
  const part = { source: "wikimedia", accent: null, substitutions: [] };
  const matches = [
    { sense: 1, rhymesWith: "go", pronunciation: 1 },
    { sense: 2, rhymesWith: "", pronunciation: null },
  ];
  const lines = format({
    ai: [{ purpose: "pronunciation", answer: { matches } }],
    result: {
      status: "finished",
      notes: [
        stubNote({ pronunciation: { transcription: { ...part, ipa: "/boʊ/" }, audio: part } }),
        { status: "failed", translations: [["уклін"]], error: { code: "skipped" } },
      ],
    },
  });
  expect(lines[0]).toContain("1 of 2 notes in English");
  expect(lines.slice(2)).toEqual([
    '      meaning 1: rhymes with "go"',
    "      meaning 2: no sure pronunciation",
    "  Added: лук",
    "  Transcription: /boʊ/ from wikimedia",
    "  Audio: from wikimedia",
    "  Not added: уклін: Nothing was changed",
  ]);
});

it("shows the pronunciations of every phrase of a sentence", () => {
  const lookup = (lemma: string) => ({
    source: "wikimedia",
    lemma,
    language: "en",
    entry: {
      isComplete: true,
      pronunciations: [
        {
          partsOfSpeech: [],
          transcriptions: [],
          recordings: [{ id: `${lemma}.ogg`, accent: null }],
        },
      ],
    },
  });
  const error = { code: "unavailable", message: "timeout" };
  const lines = format({
    lookups: [lookup("turn down"), lookup("set off")],
    downloads: [{ source: "wikimedia", id: "set off.ogg", error }],
  });
  expect(lines.slice(2, 7)).toEqual([
    '  Pronunciation of "turn down": wanted en, simple',
    "      wikimedia: any part of speech; no transcription; turn down.ogg",
    '  Pronunciation of "set off": wanted en, simple',
    "      wikimedia: any part of speech; no transcription; set off.ogg",
    "      wikimedia: could not load set off.ogg: timeout",
  ]);
});

it("gives the reason if the only card was not added", () => {
  const failed = {
    status: "failed" as const,
    translations: [["лук"]],
    error: { code: "skipped" as const },
  };
  const lines = format({ result: { status: "finished", notes: [failed] } });
  expect(lines[0]).toContain("not added");
  expect(lines.slice(1, 3)).toEqual(["  Reason:", "      Nothing was changed"]);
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
      status: "finished",
      notes: [
        stubNote({
          pronunciation: { transcription: { ...other, ipa: "/bəʊ/" }, audio: other },
        }),
      ],
    },
  });
  expect(lines).toContain(`  Transcription: /bəʊ/ from wikimedia, UK, ${reason}`);
});
