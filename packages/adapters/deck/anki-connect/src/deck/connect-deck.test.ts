import { describe, expect, it, vi } from "vitest";
import { PRESETS } from "#card-layout/presets.ts";
import type { NoteDraft } from "#note/build-note.types.ts";
import type { CardField } from "#note/note-fields.ts";
import { CARD_FIELDS } from "#note/note-fields.ts";
import { createNoteType } from "#note-type/create-note-type.ts";
import { connectDeck } from "./connect-deck.ts";

const noteType = createNoteType(PRESETS.intermediate, "en");
const emptyFields = Object.fromEntries(CARD_FIELDS.map((name) => [name, ""]));
const note: NoteDraft = {
  word: "ordeal",
  fields: { ...(emptyFields as Record<CardField, string>), Word: "ordeal" },
  tags: ["w2d"],
  media: [],
};

interface Call {
  readonly action: string;
  readonly version: number;
  readonly params: Record<string, unknown>;
  readonly key?: string;
}

function setup(replies: Record<string, unknown> = {}) {
  const results: Record<string, unknown> = {
    modelNames: ["Basic", noteType.name],
    modelFieldNames: [...CARD_FIELDS],
    createModel: {},
    createDeck: 1,
    addNote: 42,
    canAddNotes: [true],
    findNotes: [],
    notesInfo: [],
    storeMediaFile: "w2d_en_ordeal_1.mp3",
    ...replies,
  };
  const calls: Call[] = [];
  const fetch = vi.fn<typeof globalThis.fetch>(async (_url, init) => {
    const call: Call = JSON.parse(String(init?.body));
    calls.push(call);
    const result = results[call.action];
    return Response.json(
      result instanceof Error ? { result: null, error: result.message } : { result, error: null },
    );
  });
  return { calls, fetch, actions: () => calls.map((call) => call.action) };
}

async function open(fetch: typeof globalThis.fetch) {
  const deck = await connectDeck({ deck: "English" }, noteType, { fetch });
  if (!deck.ok) {
    throw new Error(deck.error.message);
  }
  return deck.value;
}

describe("connectDeck", () => {
  it("creates the note type and the deck on first use", async () => {
    const { calls, fetch, actions } = setup({ modelNames: ["Basic"] });
    await open(fetch);

    expect(actions()).toEqual(["modelNames", "createModel", "createDeck"]);
    expect(calls[1]).toMatchObject({
      version: 6,
      params: {
        modelName: "words2deck English",
        inOrderFields: [...CARD_FIELDS],
        isCloze: false,
        css: expect.stringMatching(/\/\* w2d:2:[\da-f]{8} \*\/$/u),
        cardTemplates: [{ Name: "Forward" }, { Name: "Reverse" }, { Name: "Gap" }],
      },
    });
    expect(calls[2]?.params).toEqual({ deck: "English" });
  });

  it("does not change an existing note type", async () => {
    const { fetch, actions } = setup();
    await open(fetch);

    expect(actions()).toEqual(["modelNames", "modelFieldNames", "createDeck"]);
  });

  it("reports fields missing from an existing note type", async () => {
    const { fetch } = setup({ modelFieldNames: CARD_FIELDS.filter((name) => name !== "Synonyms") });

    expect(await connectDeck({}, noteType, { fetch })).toEqual({
      ok: false,
      error: {
        code: "note_type_mismatch",
        message: 'Note type "words2deck English" has no fields: Synonyms',
      },
    });
  });

  it("reports closed Anki as unavailable", async () => {
    const { fetch } = setup();
    fetch.mockRejectedValue(new TypeError("fetch failed"));

    expect(await connectDeck({}, noteType, { fetch })).toMatchObject({
      ok: false,
      error: { code: "unavailable" },
    });
  });

  it("reports another server on the same port as unavailable", async () => {
    const { fetch } = setup();
    fetch.mockResolvedValue(Response.json({ hello: "world" }));

    expect(await connectDeck({}, noteType, { fetch })).toMatchObject({
      ok: false,
      error: { code: "unavailable" },
    });
  });

  it("sends the API key and never shows it in an error", async () => {
    const { calls, fetch } = setup({
      modelNames: new Error("valid api key must be provided: abc"),
    });

    expect(await connectDeck({}, noteType, { fetch, apiKey: "abc" })).toEqual({
      ok: false,
      error: { code: "unauthorized", message: "valid api key must be provided: ***" },
    });
    expect(calls[0]?.key).toBe("abc");
  });
});

const info = (word: string, translation: string) => ({
  noteId: 7,
  tags: ["w2d"],
  fields: { Word: { value: word, order: 0 }, Translation: { value: translation, order: 4 } },
});

describe("findSameWord", () => {
  it("returns the translations of notes with exactly the same word", async () => {
    const { calls, fetch } = setup({
      findNotes: [1, 2],
      notesInfo: [
        info("ordeal", "<ol><li>випробування, іспит</li><li>мука</li></ol>"),
        info("Ordeal", "назва"),
      ],
    });
    const deck = await open(fetch);

    expect(await deck.findSameWord(note)).toEqual({
      ok: true,
      value: [
        {
          id: 7,
          word: "ordeal",
          transcriptions: [],
          fields: {
            Word: "ordeal",
            Translation: "<ol><li>випробування, іспит</li><li>мука</li></ol>",
          },
          tags: ["w2d"],
          senses: [["випробування", "іспит"], ["мука"]],
        },
      ],
    });
    expect(calls.at(-2)?.params).toEqual({
      query: String.raw`deck:"English" -deck:"English\:\:*" (note:"words2deck English" OR note:"words2deck Vocab v1") Word:"ordeal"`,
    });
  });

  it("escapes characters that are special in the search", async () => {
    const { calls, fetch } = setup({ findNotes: [], notesInfo: [] });
    const deck = await open(fetch);
    await deck.findSameWord({ ...note, fields: { ...note.fields, Word: 'a*b_"c"' } });

    expect(calls.at(-1)?.params.query).toContain(String.raw`Word:"a\*b\_\"c\""`);
  });
});

describe("replaceNote", () => {
  const existing = {
    id: 7,
    word: "ordeal",
    transcriptions: [],
    fields: {},
    tags: ["w2d", "lang::en", "pos::verb", "exam"],
    senses: [],
  };

  it("changes the old note and keeps the picture, what makes cards, and the user's tags", async () => {
    const { calls, fetch, actions } = setup({ updateNote: null });
    const deck = await open(fetch);
    expect((await deck.replaceNote(existing, { ...note, tags: ["w2d", "pos::noun"] })).ok).toBe(
      true,
    );

    const kept = new Set(["Image", "AddReverse", "AddGap", "ExampleMasked"]);
    const fields = Object.fromEntries(
      Object.entries(note.fields).filter(([name]) => !kept.has(name)),
    );
    expect(calls.at(-1)).toMatchObject({ action: "updateNote" });
    expect(calls.at(-1)?.params).toEqual({
      note: { id: 7, fields, tags: ["exam", "w2d", "pos::noun"] },
    });
    expect(actions()).not.toContain("addNote");
  });

  it("changes nothing when the audio cannot be stored", async () => {
    const { fetch, actions } = setup({ storeMediaFile: new Error("disk is full") });
    const deck = await open(fetch);
    const media = [{ fileName: "w2d_en_ordeal_1.mp3", data: new Uint8Array([0]) }];

    const fields = { ...note.fields, Audio: "[sound:w2d_en_ordeal_1.mp3]" };
    expect(await deck.replaceNote(existing, { ...note, fields, media })).toMatchObject({
      ok: false,
    });
    expect(actions()).not.toContain("updateNote");
  });

  it.each([
    ["adds a picture to a note without one", "", true],
    ["keeps the picture that the note has", '<img src="mine.jpg">', false],
  ])("%s", async (_name, Image, isNew) => {
    const fileName = "w2d_image_1.png";
    const picture = {
      ...note,
      fields: { ...note.fields, Image: `<img src="${fileName}">` },
      media: [{ fileName, data: new Uint8Array([0]) }],
    };
    const { calls, fetch, actions } = setup({ storeMediaFile: fileName, updateNote: null });
    const deck = await open(fetch);
    expect(await deck.replaceNote({ ...existing, fields: { Image } }, picture)).toMatchObject({
      ok: true,
    });

    expect(actions().includes("storeMediaFile")).toBe(isNew);
    expect(JSON.stringify(calls.at(-1)?.params).includes(fileName)).toBe(isNew);
  });
});

describe("addNote", () => {
  it("sends the note and returns its id", async () => {
    const { calls, fetch } = setup();
    const deck = await open(fetch);

    expect(await deck.addNote(note)).toEqual({ ok: true, value: 42 });
    expect(calls.at(-1)).toMatchObject({
      action: "addNote",
      params: {
        note: {
          deckName: "English",
          modelName: "words2deck English",
          fields: { Word: "ordeal" },
          tags: ["w2d"],
          options: { allowDuplicate: false, duplicateScope: "deck" },
        },
      },
    });
  });

  it("refuses a word of the old note type before it stores the audio", async () => {
    const media = [{ fileName: "w2d_en_ordeal_1.mp3", data: new Uint8Array([0]) }];
    const { calls, fetch, actions } = setup({
      findNotes: [7],
      notesInfo: [info("ordeal", "мука")],
    });
    const deck = await open(fetch);

    expect(await deck.addNote({ ...note, media })).toMatchObject({ error: { code: "duplicate" } });
    expect(calls.at(-2)?.params.query).toContain('(note:"words2deck Vocab v1")');
    expect(actions()).not.toContain("storeMediaFile");
    expect(actions()).not.toContain("addNote");
    expect(await deck.addNote(note, { allowDuplicate: true })).toEqual({ ok: true, value: 42 });
  });

  describe("with audio", () => {
    const spoken = {
      ...note,
      media: [{ fileName: "w2d_en_ordeal_1.mp3", data: new Uint8Array([0, 255]) }],
    };

    it("stores the file before the note", async () => {
      const { calls, fetch, actions } = setup();
      const deck = await open(fetch);
      expect(await deck.addNote(spoken)).toEqual({ ok: true, value: 42 });

      expect(actions().slice(-3)).toEqual(["canAddNotes", "storeMediaFile", "addNote"]);
      expect(calls.at(-2)?.params).toEqual({ filename: "w2d_en_ordeal_1.mp3", data: "AP8=" });
      expect(calls.at(-1)?.params).toEqual({ note: expect.not.objectContaining({ media: [] }) });
    });

    it("does not store the file of a duplicate", async () => {
      const { fetch, actions } = setup({
        canAddNotes: [false],
        addNote: new Error("cannot create note because it is a duplicate"),
      });
      const deck = await open(fetch);

      expect(await deck.addNote(spoken)).toMatchObject({ error: { code: "duplicate" } });
      expect(actions()).not.toContain("storeMediaFile");
    });

    it("adds no note when the file cannot be stored", async () => {
      const { fetch, actions } = setup({ storeMediaFile: new Error("disk is full") });
      const deck = await open(fetch);

      expect(await deck.addNote(spoken)).toMatchObject({ error: { code: "rejected" } });
      expect(actions()).not.toContain("addNote");
    });
  });

  it("allows a duplicate only when asked", async () => {
    const { calls, fetch } = setup();
    const deck = await open(fetch);
    await deck.addNote(note, { allowDuplicate: true });

    expect(calls.at(-1)?.params).toMatchObject({ note: { options: { allowDuplicate: true } } });
  });

  it.each([
    ["cannot create note because it is a duplicate", "duplicate"],
    ["cannot create note because it is empty", "rejected"],
  ])("maps %j to %s", async (message, code) => {
    const { fetch } = setup({ addNote: new Error(message) });
    const deck = await open(fetch);

    expect(await deck.addNote(note)).toEqual({ ok: false, error: { code, message } });
  });
});
