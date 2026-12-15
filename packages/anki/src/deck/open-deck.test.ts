import { describe, expect, it, vi } from "vitest";
import type { NoteDraft } from "../note/build-note.types.ts";
import { NOTE_FIELDS, type NoteField } from "../note/note-fields.ts";
import { createVocabNoteType } from "../note-type/create-vocab-note-type.ts";
import { openDeck } from "./open-deck.ts";

const noteType = createVocabNoteType();
const emptyFields = Object.fromEntries(NOTE_FIELDS.map((name) => [name, ""]));
const note: NoteDraft = {
  fields: { ...(emptyFields as Record<NoteField, string>), Word: "ordeal" },
  tags: ["w2d"],
};

interface Call {
  readonly action: string;
  readonly version: number;
  readonly params: Record<string, unknown>;
  readonly key?: string;
}

/** Anki where our note type already exists. An `Error` becomes an error reply. */
function setup(replies: Record<string, unknown> = {}) {
  const results: Record<string, unknown> = {
    modelNames: ["Basic", noteType.name],
    modelFieldNames: [...NOTE_FIELDS],
    createModel: {},
    createDeck: 1,
    addNote: 42,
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
  const deck = await openDeck({ deck: "English" }, noteType, { fetch });
  if (!deck.ok) throw new Error(deck.error.message);
  return deck.value;
}

describe("openDeck", () => {
  it("creates the note type and the deck on first use", async () => {
    const { calls, fetch, actions } = setup({ modelNames: ["Basic"] });
    await open(fetch);

    expect(actions()).toEqual(["modelNames", "createModel", "createDeck"]);
    expect(calls[1]).toMatchObject({
      version: 6,
      params: {
        modelName: "words2deck Vocab v1",
        inOrderFields: [...NOTE_FIELDS],
        isCloze: false,
        cardTemplates: [{ Name: "Forward" }, { Name: "Reverse" }],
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
    const { fetch } = setup({ modelFieldNames: NOTE_FIELDS.filter((name) => name !== "Synonyms") });

    expect(await openDeck({}, noteType, { fetch })).toEqual({
      ok: false,
      error: {
        code: "note_type_mismatch",
        message: 'Note type "words2deck Vocab v1" has no fields: Synonyms',
      },
    });
  });

  it("reports closed Anki as unavailable", async () => {
    const { fetch } = setup();
    fetch.mockRejectedValue(new TypeError("fetch failed"));

    expect(await openDeck({}, noteType, { fetch })).toMatchObject({
      ok: false,
      error: { code: "unavailable" },
    });
  });

  it("reports another server on the same port as unavailable", async () => {
    const { fetch } = setup();
    fetch.mockResolvedValue(Response.json({ hello: "world" }));

    expect(await openDeck({}, noteType, { fetch })).toMatchObject({
      ok: false,
      error: { code: "unavailable" },
    });
  });

  it("sends the API key and never shows it in an error", async () => {
    const { calls, fetch } = setup({
      modelNames: new Error("valid api key must be provided: abc"),
    });

    expect(await openDeck({}, noteType, { fetch, apiKey: "abc" })).toEqual({
      ok: false,
      error: { code: "unauthorized", message: "valid api key must be provided: ***" },
    });
    expect(calls[0]?.key).toBe("abc");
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
          modelName: "words2deck Vocab v1",
          fields: { Word: "ordeal" },
          tags: ["w2d"],
          options: { allowDuplicate: false, duplicateScope: "deck" },
        },
      },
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
