import type { DeckEntry } from "@w2d/core";
import { Analysis } from "@w2d/core";
import { describe, expect, it, vi } from "vitest";
import ordealJson from "#note/fixtures/ordeal.json" with { type: "json" };
import { NOTE_FIELDS } from "#note/note-fields.ts";
import { createVocabNoteType } from "#note-type/create-vocab-note-type.ts";
import { openDeck } from "./open-deck.ts";

const ordeal = Analysis.parse(ordealJson);
const entry: DeckEntry = { analysis: ordeal, input: { text: "ordeal" }, pronunciation: undefined };
const settings = {
  noteType: createVocabNoteType(),
  profile: { nativeLang: "uk", learningLangs: ["en"] },
};

function setup(results: Record<string, unknown> = {}) {
  const sent: { action: string; params: Record<string, unknown> }[] = [];
  const fetch = vi.fn<typeof globalThis.fetch>(async (_url, init) => {
    const call = JSON.parse(String(init?.body));
    sent.push(call);
    const replies: Record<string, unknown> = {
      modelNames: [settings.noteType.name],
      modelFieldNames: [...NOTE_FIELDS],
      createDeck: 1,
      addNote: 42,
      updateNote: null,
      findNotes: [7],
      notesInfo: [
        {
          noteId: 7,
          tags: ["exam"],
          fields: {
            Word: { value: "ordeal" },
            Translation: { value: "мука" },
            Reading: { value: "/ɔːˈdiːl/ · [ɔːˈdiːɫ]" },
          },
        },
      ],
      ...results,
    };
    return Response.json({ result: replies[call.action], error: null });
  });
  return { sent, fetch };
}

async function open(fetch: typeof globalThis.fetch) {
  const deck = await openDeck({ deck: "English" }, settings, { fetch });
  if (!deck.ok) {
    throw new Error(deck.error.message);
  }
  return deck.value;
}

describe("openDeck", () => {
  it("adds an entry as a filled note and returns the word on it", async () => {
    const { sent, fetch } = setup({ findNotes: [], notesInfo: [] });
    const deck = await open(fetch);

    expect(await deck.add(entry)).toEqual({ ok: true, value: { id: 42, word: "ordeal" } });
    expect(sent.at(-1)?.params).toMatchObject({
      note: { fields: { Word: "ordeal", Translation: expect.stringContaining("випробування") } },
    });
  });

  it("finds notes with the same word and reads their transcriptions", async () => {
    const deck = await open(setup().fetch);

    expect(await deck.findSame(entry)).toMatchObject({
      value: [
        { id: 7, word: "ordeal", transcriptions: ["/ɔːˈdiːl/", "[ɔːˈdiːɫ]"], tags: ["exam"] },
      ],
    });
  });

  it("replaces a note and keeps its id", async () => {
    const { sent, fetch } = setup();
    const deck = await open(fetch);
    const existing = {
      id: 7,
      word: "ordeal",
      transcriptions: [],
      tags: ["exam"],
      fields: {},
      senses: [],
    };

    expect(await deck.replace(existing, entry)).toEqual({
      ok: true,
      value: { id: 7, word: "ordeal" },
    });
    expect(sent.at(-1)?.action).toBe("updateNote");
  });

  it("refuses an analysis that is not finished, without calling Anki", async () => {
    const { sent, fetch } = setup();
    const deck = await open(fetch);
    const before = sent.length;
    const unclear = { ...entry, analysis: { ...ordeal, status: "needs_clarification" as const } };

    expect(await deck.add(unclear)).toEqual({
      ok: false,
      error: { code: "rejected", message: 'No note for "ordeal"' },
    });
    expect(sent).toHaveLength(before);
  });
});
