import { describe, expect, it, vi } from "vitest";
import type { Analysis } from "#domain/analysis/analysis.schema.ts";
import bank from "#domain/analysis/fixtures/bank-context.json" with { type: "json" };
import type { PartOfSpeech } from "#domain/analysis/sense.schema.ts";
import type { TranscriptionStyle } from "#domain/pronunciation/transcription-style.schema.ts";
import type {
  AudioFile,
  Pronunciation,
  WordEntry,
} from "#domain/pronunciation/word-entry.types.ts";
import { err, ok } from "#domain/shared/result.ts";
import type { MatchPrompt } from "#ports/prompts.port.ts";
import type { WordSource } from "#ports/word-source.port.ts";
import { findReadings } from "./find-readings.ts";
import { loadReading } from "./load-reading.ts";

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

async function find(
  sources: WordSource[],
  {
    analysis = word("noun"),
    language = "en",
    style = "simple",
  }: { analysis?: Analysis; language?: string; style?: TranscriptionStyle } = {},
) {
  const [first] = (await findReadings(analysis, language, { sources, style })) ?? [];
  return first && loadReading(first, sources);
}

describe("findReadings", () => {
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

  it.each([
    ["simple", "/laɪt/", null],
    ["detailed", "[ɫɐɪt]", "General American"],
    ["both", "/laɪt/ [ɫɐɪt]", "General American"],
  ] as const)("writes %s with the help of one without an accent", async (style, ipa, accent) => {
    const light = pronunciation({
      transcriptions: [
        { ipa: "/laɪt/", accent: null },
        { ipa: "/lɑɪt/", accent: UK },
        { ipa: "[ɫɐɪt]", accent: US },
      ],
    });
    expect(await find([stubSource("a", [light])], { style })).toMatchObject({
      transcription: ok({ value: ipa, source: "a", accent, substitutions: [] }),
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
      expect(await find(sources, { analysis: word("phrase") })).toEqual(ambiguous);
      expect(second.findWord).not.toHaveBeenCalled();
    });

    it("takes any if they sound the same, even written differently", async () => {
      const same = { ...noun, transcriptions: [{ ipa: "/ɹɛkɚ̯d/", accent: null }] };
      const found = await find([stubSource("a", [noun, same])]);
      expect(found?.transcription.ok).toBe(true);
    });
  });

  describe("with a heteronym", () => {
    const weapon = pronunciation({
      partsOfSpeech: ["noun"],
      transcriptions: [
        { ipa: "/boʊ/", accent: US },
        { ipa: "/bəʊ/", accent: UK },
      ],
    });
    const bend = pronunciation({
      partsOfSpeech: ["noun", "verb"],
      transcriptions: [{ ipa: "/baʊ/", accent: null }],
    });
    const bendAgain = pronunciation({
      partsOfSpeech: ["verb"],
      transcriptions: [{ ipa: "/ˈbaʊ/", accent: null }],
    });

    function ask(answer: unknown, ...partsOfSpeech: PartOfSpeech[]) {
      const build = vi.fn<MatchPrompt["build"]>(() => ({ system: "", prompt: "" }));
      const generateStructured = vi.fn(async () => ok(answer));
      const readings = findReadings(word(...partsOfSpeech), "en", {
        sources: [stubSource("a", [weapon, bend, bendAgain])],
        style: "simple",
        matcher: { llm: { generateStructured }, prompt: { build } },
      });
      return { build, generateStructured, readings };
    }

    const match = (...pronunciations: (number | null)[]) => ({
      matches: pronunciations.map((number, index) => ({
        sense: index + 1,
        rhymesWith: "",
        pronunciation: number,
      })),
    });

    it("gives each meaning the pronunciation that the AI chose", async () => {
      const { build, readings } = ask(match(1, 2, 1), "noun", "noun", "noun");
      expect(await readings).toMatchObject([
        {
          senses: [{}, {}],
          transcription: { value: { value: "/boʊ/" } },
          ownIpas: ["/boʊ/", "/bəʊ/"],
          otherIpas: ["/baʊ/", "/ˈbaʊ/"],
        },
        { senses: [{}], transcription: { value: { value: "/baʊ/" } } },
      ]);
      expect(build.mock.calls[0]?.[0]).toMatchObject({
        senses: [{ number: 1, translations: ["берег"] }, { number: 2 }, { number: 3 }],
        pronunciations: [
          { number: 1, transcriptions: ["/boʊ/ (General American)", "/bəʊ/ (UK)"] },
          { number: 2, partsOfSpeech: ["noun", "verb"] },
        ],
      });
    });

    it("asks only about the meanings that the part of speech does not decide", async () => {
      const { build, readings } = ask(
        { matches: [{ sense: 2, rhymesWith: "", pronunciation: 1 }] },
        "verb",
        "noun",
      );
      expect(await readings).toMatchObject([
        { senses: [{ partOfSpeech: "verb" }], transcription: { value: { value: "/baʊ/" } } },
        { senses: [{ partOfSpeech: "noun" }], transcription: { value: { value: "/boʊ/" } } },
      ]);
      expect(build.mock.calls[0]?.[0].senses.map(({ number }) => number)).toEqual([2]);
    });

    it("does not ask when the part of speech decides everything", async () => {
      const { generateStructured, readings } = ask(match(), "verb");
      expect(await readings).toHaveLength(1);
      expect(generateStructured).not.toHaveBeenCalled();
    });

    it.each([
      ["is not sure", match(1, null)],
      ["names a pronunciation that does not exist", match(1, 3)],
      ["forgets a meaning", match(1)],
      ["answers with something else", "bow"],
    ])("keeps the meanings together without a sound when the AI %s", async (_name, answer) => {
      expect(await ask(answer, "noun", "noun").readings).toMatchObject([
        { senses: [{}, {}], transcription: err("ambiguous"), recording: err("ambiguous") },
      ]);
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
