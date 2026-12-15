import { Analysis, type LookupInput, type Profile, type Sense } from "@w2d/core";
import { describe, expect, it } from "vitest";
import { buildNote } from "./build-note.ts";
import haeuser from "./fixtures/haeuser-inflected.json" with { type: "json" };
import ordealJson from "./fixtures/ordeal.json" with { type: "json" };
import type { NoteOptions } from "./note-options.schema.ts";

const profile: Profile = { nativeLang: "uk", learningLangs: ["en", "de"] };
const ordeal = Analysis.parse(ordealJson);

/** The only sense of "ordeal" with some values replaced. */
function sense(changes: Partial<Sense> = {}): Sense {
  return { ...(ordeal.senses[0] as Sense), ...changes };
}

function build(
  changes: Partial<Analysis> = {},
  input: LookupInput = { text: "ordeal" },
  options?: NoteOptions,
) {
  const result = buildNote(Analysis.parse({ ...ordeal, ...changes }), input, profile, options);
  if (!result.ok) throw new Error(result.error.status);
  return result.value;
}

describe("buildNote", () => {
  it("fills the fields of a simple word", () => {
    expect(build()).toEqual({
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
        W2dMeta: '{"v":1,"src":"en","dst":"uk"}',
      },
      tags: ["w2d", "lang::en", "pos::noun"],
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

    expect(fields.W2dMeta).toBe('{"v":1,"src":"en","dst":"uk"}');
    expect(tags).toContain("lang::en");
  });

  it("uses the target language from the input", () => {
    const { fields } = build({}, { text: "ordeal", targetLang: "pl" });

    expect(fields.W2dMeta).toBe('{"v":1,"src":"en","dst":"pl"}');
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

  it("returns an error when the input needs clarification", () => {
    const analysis: Analysis = {
      ...ordeal,
      status: "needs_clarification",
      senses: [],
      clarification: { question: "?", options: [] },
    };

    expect(buildNote(analysis, { text: "ordeel" }, profile)).toEqual({
      ok: false,
      error: { code: "analysis_not_ok", status: "needs_clarification" },
    });
  });
});
