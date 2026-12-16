import { describe, expect, it, vi } from "vitest";
import type { Analysis } from "../analysis/analysis.schema.ts";
import bank from "../analysis/fixtures/bank-context.json" with { type: "json" };
import type { PartOfSpeech } from "../analysis/sense.schema.ts";
import type { AudioFile, Pronunciation, WordEntry, WordSource } from "../ports/word-source.port.ts";
import { err, ok } from "../shared/result.ts";
import { findPronunciation } from "./find-pronunciation.ts";
import type { TranscriptionStyle } from "./transcription-style.schema.ts";

const US = { label: "General American", regions: ["US"] };
const UK = { label: "UK", regions: ["GB"] };
const DIALECT = { label: "Masovia", regions: [] };

const file: AudioFile = {
  data: new Uint8Array([1]),
  extension: "mp3",
  author: null,
  license: null,
  pageUrl: null,
};

function word(...partsOfSpeech: PartOfSpeech[]): Analysis {
  const senses = partsOfSpeech.map((partOfSpeech) => ({ ...bank.senses[0], partOfSpeech }));
  return { ...bank, senses } as Analysis;
}

function pronunciation(changes: Partial<Pronunciation>): Pronunciation {
  return { partsOfSpeech: [], transcriptions: [], recordings: [], ...changes };
}

function stubSource(name: string, pronunciations: Pronunciation[] | null, isComplete = true) {
  const entry: WordEntry | null = pronunciations && { pronunciations, isComplete };
  return {
    name,
    findWord: vi.fn<WordSource["findWord"]>(async () => ok(entry)),
    loadRecording: vi.fn<WordSource["loadRecording"]>(async () => ok(file)),
  };
}

const tomato = pronunciation({
  transcriptions: [
    { ipa: "/təˈmɑː.təʊ/", accent: UK },
    { ipa: "/təˈmeɪ.toʊ/", accent: US },
    { ipa: "[tʰəˈmeɪ̯ɾo]", accent: US },
  ],
  recordings: [
    { id: "uk.ogg", accent: UK },
    { id: "us.ogg", accent: US },
  ],
});

function find(
  sources: WordSource[],
  {
    analysis = word("noun"),
    language = "en",
    style = "simple",
  }: { analysis?: Analysis; language?: string; style?: TranscriptionStyle } = {},
) {
  return findPronunciation(analysis, language, { sources, style });
}

describe("findPronunciation", () => {
  it.each([
    ["en", "us.ogg", "/təˈmeɪ.toʊ/", "General American"],
    ["en-GB", "uk.ogg", "/təˈmɑː.təʊ/", "UK"],
  ])("takes the accent of %s", async (language, id, ipa, accent) => {
    const source = stubSource("a", [tomato]);
    expect(await find([source], { language })).toEqual({
      transcription: ok({ value: ipa, source: "a", accent, substitutions: [] }),
      audio: ok({ value: file, source: "a", accent, substitutions: [] }),
    });
    expect(source.loadRecording.mock.calls[0]?.[0].id).toBe(id);
  });

  it("takes another accent and says so; the transcription follows the audio", async () => {
    const source = stubSource("a", [
      pronunciation({ ...tomato, recordings: [{ id: "uk.ogg", accent: UK }] }),
    ]);
    expect(await find([source])).toMatchObject({
      transcription: { value: { value: "/təˈmɑː.təʊ/", substitutions: ["other_accent"] } },
      audio: { value: { accent: "UK", substitutions: ["other_accent"] } },
    });
  });

  it("prefers a recording without an accent to one with a wrong accent", async () => {
    const recordings = [
      { id: "dialect.ogg", accent: DIALECT },
      { id: "plain.ogg", accent: null },
    ];
    const source = stubSource("a", [pronunciation({ recordings })]);
    expect(await find([source], { language: "pl" })).toMatchObject({
      audio: { value: { accent: null, substitutions: [] } },
    });
    expect(source.loadRecording.mock.calls[0]?.[0].id).toBe("plain.ogg");
  });

  it.each([
    ["simple", ["/a/", "[b]"], "/a/", []],
    ["detailed", ["/a/", "[b]"], "[b]", []],
    ["both", ["/a/", "[b]"], "/a/ [b]", []],
    ["simple", ["[b]"], "[b]", ["other_transcription"]],
    ["detailed", ["/a/"], "/a/", ["other_transcription"]],
  ] as const)("writes %s transcription from %j", async (style, ipas, value, substitutions) => {
    const transcriptions = ipas.map((ipa) => ({ ipa, accent: null }));
    const source = stubSource("a", [pronunciation({ transcriptions })]);
    expect(await find([source], { style })).toMatchObject({
      transcription: { value: { value, substitutions } },
    });
  });

  describe("with several pronunciations", () => {
    const noun = pronunciation({
      partsOfSpeech: ["noun"],
      transcriptions: [{ ipa: "/ˈɹɛk.ɚd/", accent: US }],
    });
    const verb = pronunciation({
      partsOfSpeech: ["verb"],
      transcriptions: [{ ipa: "/ɹəˈkoɹd/", accent: US }],
    });

    it("chooses by the part of speech", async () => {
      const found = await find([stubSource("a", [noun, verb])], { analysis: word("verb") });
      expect(found?.transcription).toMatchObject({ value: { value: "/ɹəˈkoɹd/" } });
    });

    it("chooses none if several fit, and does not ask other sources", async () => {
      const second = stubSource("b", [tomato]);
      const sources = [stubSource("a", [noun, verb]), second];
      const ambiguous = { transcription: err("ambiguous"), audio: err("ambiguous") };
      expect(await find(sources, { analysis: word("noun", "verb") })).toEqual(ambiguous);
      expect(await find(sources, { analysis: word("phrase") })).toEqual(ambiguous);
      expect(second.findWord).not.toHaveBeenCalled();
    });

    it("takes any if they sound the same, even written differently", async () => {
      const same = { ...noun, transcriptions: [{ ipa: "/ɹɛkɚ̯d/", accent: null }] };
      const found = await find([stubSource("a", [noun, same])]);
      expect(found?.transcription.ok).toBe(true);
    });
  });

  describe("with several sources", () => {
    it("stops at the first one that has everything", async () => {
      const second = stubSource("b", [tomato]);
      await find([stubSource("a", [tomato]), second]);
      expect(second.findWord).not.toHaveBeenCalled();
    });

    it("takes from the next one what the first does not have", async () => {
      const onlyText = pronunciation({ transcriptions: tomato.transcriptions });
      const found = await find([
        stubSource("empty", null),
        stubSource("a", [onlyText]),
        stubSource("b", [tomato]),
      ]);
      expect(found).toMatchObject({
        transcription: { value: { source: "a" } },
        audio: { value: { source: "b" } },
      });
    });

    it("goes on when one fails", async () => {
      const broken = stubSource("a", null);
      broken.findWord.mockResolvedValue(err({ code: "unavailable", message: "timeout" }));
      expect((await find([broken, stubSource("b", [tomato])]))?.audio.ok).toBe(true);
      expect(await find([broken])).toEqual({
        transcription: err("source_failed"),
        audio: err("source_failed"),
      });
    });
  });

  it("tells a missing word from an incomplete answer", async () => {
    expect((await find([stubSource("a", null)]))?.audio).toEqual(err("not_found"));
    expect((await find([stubSource("a", [], false)]))?.audio).toEqual(err("source_failed"));
  });

  it("keeps the transcription when the audio cannot be loaded", async () => {
    const source = stubSource("a", [tomato]);
    source.loadRecording.mockResolvedValue(err({ code: "unavailable", message: "timeout" }));
    expect(await find([source])).toMatchObject({
      transcription: { ok: true },
      audio: err("source_failed"),
    });
  });

  it("looks for nothing without sources or for a whole sentence", async () => {
    const source = stubSource("a", [tomato]);
    expect(await find([])).toBeUndefined();
    const analysis: Analysis = { ...word("phrase"), entryType: "sentence" };
    expect(await find([source], { analysis })).toBeUndefined();
    expect(source.findWord).not.toHaveBeenCalled();
  });
});
