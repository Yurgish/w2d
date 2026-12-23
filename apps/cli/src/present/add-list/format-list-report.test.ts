import type { MissingReason, WordPronunciation } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { expect, it } from "vitest";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import type { ListedWord, ListReport } from "#shared/list-report.types.ts";
import { stubAddedWord } from "#testing/stub-added-word.ts";
import { formatListReport } from "./format-list-report.ts";

const added = (text: string): ListedWord => ({
  text,
  outcome: { kind: "added", notes: [stubAddedWord(text)] },
});
const rejected = (text: string, error: Diagnosis): ListedWord => ({
  text,
  outcome: { kind: "rejected", error },
});
const report: ListReport = {
  words: [added("ordeal"), added("to give up")],
  stopped: undefined,
  earlier: undefined,
  fileError: undefined,
};
const earlier = { count: 20, since: "2026-12-18T10:00:00.000Z" };

it("names the added words", () => {
  expect(formatListReport(report, true)).toEqual({
    messages: [{ kind: "success", text: "Added 2 of 2 to English: ordeal, to give up" }],
    failed: false,
  });
});

it("succeeds when a word was already in the deck", () => {
  const output = formatListReport(
    { ...report, words: [...report.words, { text: "bank", outcome: { kind: "known" } }] },
    true,
  );
  expect(output.failed).toBe(false);
  expect(output.messages[1]?.text).toBe("Already in the deck (1): bank");
});

it("explains what was not added and how to go on", () => {
  const { messages, failed } = formatListReport(
    {
      ...report,
      words: [
        rejected("blorft", { code: "not_found", text: "blorft" }),
        rejected("chat", { code: "wrong_language", detected: "fr", learning: ["en"] }),
        rejected("qwe", { code: "not_found", text: "qwe" }),
        ...Array.from(
          { length: 11 },
          (_, index): ListedWord => ({
            text: `w${index}`,
            outcome: { kind: "left" },
          }),
        ),
      ],
      stopped: { code: "llm_rate_limited", provider: "gemini", detail: "quota" },
      earlier,
    },
    true,
  );
  expect(failed).toBe(true);
  expect(messages[0]).toEqual({ kind: "info", text: "Added 0 of 14" });
  expect(messages[1]?.text).toBe(
    [
      "Not found (2): blorft, qwe",
      "In another language (1): chat",
      "Left (11): w0, w1, w2, w3, w4, w5, w6, w7, w8, w9, and 1 more",
      "Details of a word: w2d why <word>",
    ].join("\n"),
  );
  expect(messages[2]).toMatchObject({ kind: "error" });
  expect(messages[2]?.text).toContain("The limit of Gemini is reached");
  expect(messages[3]?.text).toBe(
    "Add the rest, also 20 words from before (since 18 Dec 2026): w2d add --left",
  );
});

it("says why a word is left, but a reason that stopped the list only once", () => {
  const closed: Diagnosis = { code: "anki_unauthorized", detail: "wrong key" };
  const { messages } = formatListReport(
    {
      ...report,
      words: [
        {
          text: "March",
          outcome: { kind: "left", error: { code: "rejected", detail: "disk is full" } },
        },
        {
          text: "recieve",
          outcome: { kind: "left", error: { code: "cancelled", detail: "Cancelled" } },
        },
        { text: "bow", outcome: { kind: "left", error: closed, stopsList: true } },
        { text: "lead", outcome: { kind: "left" } },
      ],
      stopped: closed,
    },
    false,
  );
  expect(messages[1]?.text).toBe(
    [
      "Left (1): March",
      "  disk is full",
      "Left (1): recieve",
      "  No answer to the question",
      "Left (2): bow, lead",
    ].join("\n"),
  );
});

it("reminds about earlier words without a failure", () => {
  const { messages, failed } = formatListReport({ ...report, earlier }, true);
  expect(failed).toBe(false);
  expect(messages.at(-1)?.text).toBe(
    "Still not added: 20 words from before (since 18 Dec 2026). Add them: w2d add --left",
  );
});

it("names the added words without audio or transcription, grouped by the reason", () => {
  const missing = (
    text: string,
    audio: MissingReason,
    transcription?: MissingReason,
  ): ListedWord => {
    const pronunciation: WordPronunciation = {
      transcription: transcription
        ? err(transcription)
        : ok({ value: "/x/", source: "wikimedia", accent: null, substitutions: [] }),
      audio: err(audio),
    };
    return {
      text,
      outcome: { kind: "added", notes: [{ ...stubAddedWord(text), pronunciation }] },
    };
  };
  const { messages, failed } = formatListReport(
    {
      ...report,
      words: [
        rejected("blorft", { code: "not_found", text: "blorft" }),
        missing("bow", "ambiguous"),
        missing("ordeal", "not_found", "not_found"),
        missing("lead", "ambiguous"),
        added("apple"),
      ],
    },
    true,
  );
  expect(failed).toBe(true);
  expect(messages[1]?.text).toBe(
    [
      "Not found (1): blorft",
      "No audio (2): bow, lead",
      "  skipped, the word has several pronunciations",
      "No audio (1): ordeal",
      "  not found",
      "No transcription (1): ordeal",
      "  not found",
      "Details of a word: w2d why <word>",
    ].join("\n"),
  );
});

it("succeeds and tells how to learn more when only the audio is missing", () => {
  const pronunciation: WordPronunciation = {
    transcription: ok({ value: "/x/", source: "wikimedia", accent: null, substitutions: [] }),
    audio: err("source_failed"),
  };
  const { messages, failed } = formatListReport(
    {
      ...report,
      words: [
        {
          text: "bow",
          outcome: { kind: "added", notes: [{ ...stubAddedWord("bow"), pronunciation }] },
        },
      ],
    },
    true,
  );
  expect(failed).toBe(false);
  expect(messages[1]?.text).toBe(
    [
      "No audio (1): bow",
      "  skipped, the source did not answer",
      "Details of a word: w2d why <word>",
    ].join("\n"),
  );
});

it("suggests the generated voice only when a word has no audio", () => {
  const pronunciation: WordPronunciation = {
    transcription: ok({ value: "/x/", source: "wikimedia", accent: null, substitutions: [] }),
    audio: err("not_found"),
  };
  const bow: ListedWord = {
    text: "bow",
    outcome: { kind: "added", notes: [{ ...stubAddedWord("bow"), pronunciation }] },
  };
  const hint = "A generated voice for words without a recording: w2d config piper";
  expect(formatListReport({ ...report, words: [bow] }, false, true).messages[1]?.text).toContain(
    hint,
  );
  expect(formatListReport(report, false, true).messages[1]?.text ?? "").not.toContain(hint);
});
