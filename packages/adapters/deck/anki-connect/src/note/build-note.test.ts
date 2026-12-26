import type { AudioFile, Chosen, LookupInput, Profile, Sense, WordPronunciation } from "@w2d/core";
import { Analysis, err, ok } from "@w2d/core";
import { describe, expect, it } from "vitest";
import haeuser from "#note/fixtures/haeuser-inflected.json" with { type: "json" };
import ordealJson from "#note/fixtures/ordeal.json" with { type: "json" };
import { buildNote } from "./build-note.ts";
import type { NoteOptions } from "./note-options.schema.ts";

const profile: Profile = { nativeLang: "uk", learningLangs: ["en", "de"] };
const ordeal = Analysis.parse(ordealJson);

function sense(changes: Partial<Sense> = {}): Sense {
  return { ...(ordeal.senses[0] as Sense), ...changes };
}

function build(
  changes: Partial<Analysis> = {},
  input: LookupInput = { text: "ordeal" },
  options?: NoteOptions,
  pronunciation?: WordPronunciation,
) {
  const analysis = Analysis.parse({ ...ordeal, ...changes });
  const result = buildNote(
    { analysis, input, pronunciation },
    "vocab-v1",
    options ? { profile, note: options } : { profile },
  );
  if (!result.ok) {
    throw new Error(result.error.status);
  }
  return result.value;
}

describe("buildNote for Vocab v1", () => {
  it("fills the fields of a simple word", () => {
    expect(build()).toEqual({
      word: "ordeal",
      fields: {
        Word: "ordeal",
        Reading: "",
        PartOfSpeech: "n",
        Forms: "",
        Translation: "тяжке випробування",
        Definition: "A very unpleasant, painful, or difficult experience.",
        DefinitionNative: "Дуже неприємний або болісний досвід.",
        Examples:
          '<div class="example">Surviving the storm was a terrible <b>ordeal</b> for them.' +
          '<div class="example-translation">Пережити бурю було для них тяжким випробуванням.</div></div>',
        ExampleMasked: "",
        Synonyms: "trial",
        Antonyms: "",
        Context: "",
        Notes: "",
        Audio: "",
        AudioSource: "",
        Image: "",
        AddReverse: "y",
        W2dMeta: '{"v":2,"src":"en","dst":"uk"}',
      },
      tags: ["w2d", "lang::en", "pos::noun"],
      media: [],
    });
  });

  it("puts the article into the word and the gender into the forms", () => {
    const { fields, tags } = build(Analysis.parse(haeuser));

    expect(fields).toMatchObject({
      Word: "das Haus",
      PartOfSpeech: "n",
      Forms: "neuter · plural: Häuser",
      Translation: "будинок, дім",
      Notes: "Häuser — множина від Haus",
    });
    expect(tags).toContain("lang::de");
  });

  it("numbers several senses and keeps the numbers of both definitions equal", () => {
    const { fields } = build({
      lemma: "worship",
      senses: [
        sense({ translations: ["поклоніння"], definition: "Great love.", definitionL1: null }),
        sense({
          partOfSpeech: "verb",
          translations: ["поклонятися", "обожнювати"],
          definition: "To show great love.",
          definitionL1: "Виявляти велику любов.",
        }),
      ],
    });

    expect(fields).toMatchObject({
      Word: "worship",
      PartOfSpeech: "n / v",
      Translation: "<ol><li>поклоніння</li><li>поклонятися, обожнювати</li></ol>",
      DefinitionNative: "<ol><li>Great love.</li><li>Виявляти велику любов.</li></ol>",
      Synonyms: "trial",
    });
  });

  it("escapes text from the AI and the user", () => {
    const { fields } = build(
      { lemma: "R&D", senses: [sense({ definition: "Use <b> & </b>" })] },
      { text: "R&D", context: "a < b" },
    );

    expect(fields).toMatchObject({
      Word: "R&amp;D",
      Definition: "Use &lt;b&gt; &amp; &lt;/b&gt;",
      Context: "a &lt; b",
    });
  });

  it("uses the active learning language for a word entered in the native one", () => {
    const { fields, tags } = build({ detectedLanguage: "uk-UA" }, { text: "випробування" });

    expect(fields.W2dMeta).toBe('{"v":2,"src":"en","dst":"uk"}');
    expect(tags).toContain("lang::en");
  });

  it("uses the target language from the input", () => {
    const { fields } = build({}, { text: "ordeal", targetLang: "pl" });

    expect(fields.W2dMeta).toBe('{"v":2,"src":"en","dst":"pl"}');
  });

  it("keeps the sentence the word was highlighted in", () => {
    const { fields } = build({}, { text: "It was an ordeal.", highlight: "ordeal" });

    expect(fields.Context).toBe("It was an ordeal.");
  });

  it("collects register, domain, and literal translation into notes", () => {
    const { fields, tags } = build({
      entryType: "idiom",
      literalTranslation: "зламати лід",
      senses: [sense({ partOfSpeech: "phrase", register: "informal", domain: "Social life" })],
    });

    expect(fields.PartOfSpeech).toBe("idiom");
    expect(fields.Notes).toBe("informal<br>Social life<br>lit. зламати лід");
    expect(tags).toContain("domain::social_life");
  });

  it("adds no reverse card when it is turned off", () => {
    expect(build({}, undefined, { addReverse: false }).fields.AddReverse).toBe("");
  });

  it.each(["sentence", "proverb"] as const)("adds no reverse card for a %s", (entryType) => {
    expect(build({ entryType }).fields.AddReverse).toBe("");
  });

  describe("with a pronunciation", () => {
    const transcription: Chosen<string> = {
      value: "/ɔːˈdiːl/",
      source: "wikimedia",
      accent: "UK",
      substitutions: ["other_accent"],
    };
    const audio: Chosen<AudioFile> = {
      ...transcription,
      value: {
        data: new Uint8Array([1, 2, 3]),
        extension: "mp3",
        author: "A & B",
        license: "CC BY-SA 4.0",
        pageUrl: 'https://commons.wikimedia.org/wiki/File:"x".wav?a=1&b=2',
        synthetic: false,
      },
    };
    const pronounce = (changes: Partial<Analysis>, pronunciation: WordPronunciation) =>
      build(changes, undefined, undefined, pronunciation);

    it("adds the transcription, the audio, its credits, and the reasons", () => {
      const {
        fields,
        media: [media],
      } = pronounce({}, { transcription: ok(transcription), audio: ok(audio) });

      expect(media?.fileName).toMatch(/^w2d_en_ordeal_[\da-f]{8}\.mp3$/u);
      expect(media?.data).toBe(audio.value.data);
      expect(fields).toMatchObject({
        Reading: "/ɔːˈdiːl/",
        Audio: `[sound:${media?.fileName}]`,
        AudioSource:
          "UK · A &amp; B · CC BY-SA 4.0 · " +
          '<a href="https://commons.wikimedia.org/wiki/File:%22x%22.wav?a=1&amp;b=2">wikimedia</a>',
      });
      const origin = { from: "wikimedia", accent: "UK", why: ["other_accent"] };
      expect(JSON.parse(fields.W2dMeta)).toEqual({
        v: 2,
        src: "en",
        dst: "uk",
        ipa: origin,
        audio: origin,
      });
    });

    it("says that a voice program made the audio", () => {
      const voice = { author: "Piper · en_GB-alba-medium", license: "CC BY 4.0", pageUrl: null };
      const { fields } = pronounce(
        {},
        {
          transcription: err("not_found"),
          audio: ok({
            ...audio,
            source: "piper",
            value: { ...audio.value, ...voice, synthetic: true },
          }),
        },
      );

      expect(fields.AudioSource).toBe(
        "Synthetic voice · UK · Piper · en_GB-alba-medium · CC BY 4.0 · piper",
      );
      expect(JSON.parse(fields.W2dMeta)).toMatchObject({
        audio: { from: "piper", synthetic: true },
      });
    });

    it("keeps the reading from the AI before the transcription", () => {
      const {
        fields,
        media: [media],
      } = pronounce(
        { reading: "ねこ" },
        { transcription: ok({ ...transcription, value: "[ne̞ko̞]" }), audio: err("not_found") },
      );

      expect(fields).toMatchObject({ Reading: "ねこ · [ne̞ko̞]", Audio: "", AudioSource: "" });
      expect(media).toBeUndefined();
      expect(JSON.parse(fields.W2dMeta)).toMatchObject({ audio: { why: ["not_found"] } });
    });

    it("gives a phrase a file name that Anki does not change", () => {
      const {
        media: [media],
      } = pronounce(
        { lemma: "let the cat / dog out of the bag" },
        { transcription: err("not_found"), audio: ok(audio) },
      );

      expect(media?.fileName).toMatch(/^w2d_en_let-the-cat-dog-out-of-th_[\da-f]{8}\.mp3$/u);
    });
  });

  it("names the audio of a capitalized word in lower case, as Anki saves it", () => {
    const pronunciation: WordPronunciation = {
      transcription: err("not_found"),
      audio: ok({
        value: {
          data: new Uint8Array([1]),
          extension: "mp3",
          author: null,
          license: null,
          pageUrl: null,
          synthetic: false,
        },
        source: "wikimedia",
        accent: null,
        substitutions: [],
      }),
    };
    const {
      fields,
      media: [media],
    } = build({ lemma: "March" }, undefined, undefined, pronunciation);

    expect(media?.fileName).toMatch(/^w2d_en_march_[\da-f]{8}\.mp3$/u);
    expect(fields.Audio).toBe(`[sound:${media?.fileName}]`);
  });

  it("puts the picture into a file that does not depend on the word", () => {
    const image = { data: new Uint8Array([1, 2]), extension: "png" };
    const notes = ["ordeal", "trial"].map((lemma) => {
      const analysis = Analysis.parse({ ...ordeal, lemma });
      const entry = { analysis, input: { text: lemma }, pronunciation: undefined, image };
      return buildNote(entry, "by-language", { profile });
    });

    for (const note of notes) {
      expect(note).toMatchObject({
        value: {
          fields: { Image: expect.stringMatching(/^<img src="w2d_image_[\da-f]{8}\.png">$/u) },
          media: [{ data: image.data }],
        },
      });
    }
    expect(notes[0]?.ok && notes[0].value.media).toEqual(notes[1]?.ok && notes[1].value.media);
  });

  it("returns an error when the input needs clarification", () => {
    const analysis: Analysis = {
      ...ordeal,
      status: "needs_clarification",
      senses: [],
      clarification: { options: [] },
    };

    const entry = { analysis, input: { text: "ordeel" }, pronunciation: undefined };

    expect(buildNote(entry, "vocab-v1", { profile })).toEqual({
      ok: false,
      error: { code: "analysis_not_ok", status: "needs_clarification" },
    });
  });
});
