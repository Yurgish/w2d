import type { DeckEntry } from "@w2d/core";
import { Analysis } from "@w2d/core";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { PRESETS } from "#card-layout/presets.ts";
import ordealJson from "#note/fixtures/ordeal.json" with { type: "json" };
import { CARD_FIELDS, NOTE_FIELDS } from "#note/note-fields.ts";
import { createNoteType } from "#note-type/create-note-type.ts";
import { openDeck } from "./open-deck.ts";

const ordeal = Analysis.parse(ordealJson);
const entry: DeckEntry = { analysis: ordeal, input: { text: "ordeal" }, pronunciation: undefined };
const settings = {
  noteType: createNoteType(PRESETS.intermediate, "en"),
  profile: { nativeLang: "uk", learningLangs: ["en"] },
};

function setup(results: Record<string, unknown> = {}) {
  const sent: { action: string; params: Record<string, unknown> }[] = [];
  const fetch = vi.fn<typeof globalThis.fetch>(async (_url, init) => {
    const call = JSON.parse(String(init?.body));
    sent.push(call);
    const replies: Record<string, unknown> = {
      modelNames: [settings.noteType.name],
      modelFieldNames: [...CARD_FIELDS],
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

  it.each([
    ["an old note", NOTE_FIELDS, 2],
    ["a note of the language", CARD_FIELDS, 3],
  ])("replaces %s in its own format and keeps its id", async (_, names, version) => {
    const { sent, fetch } = setup();
    const deck = await open(fetch);
    const existing = {
      id: 7,
      word: "ordeal",
      transcriptions: [],
      tags: ["exam"],
      fields: Object.fromEntries(names.map((name) => [name, ""])),
      senses: [],
    };

    expect(await deck.replace(existing, entry)).toEqual({
      ok: true,
      value: { id: 7, word: "ordeal" },
    });
    const { action, params } = sent.at(-1) ?? {};
    const { fields } = z.object({ fields: z.record(z.string(), z.string()) }).parse(params?.note);
    expect(action).toBe("updateNote");
    expect(names).toEqual(expect.arrayContaining(Object.keys(fields)));
    expect(JSON.parse(fields.W2dMeta ?? "")).toMatchObject({ v: version });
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
