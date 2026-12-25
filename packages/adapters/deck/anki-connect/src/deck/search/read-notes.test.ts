import { describe, expect, it, vi } from "vitest";
import { readNotes } from "./read-notes.ts";

const NOTE_TYPE = "words2deck English";

/** Anki with this number of notes; `failsAt` is the first note that it cannot give. */
function anki(count: number, failsAt = Number.POSITIVE_INFINITY) {
  const calls: { action: string; params: { query?: string; notes?: number[] } }[] = [];
  const fetch = vi.fn<typeof globalThis.fetch>(async (_url, init) => {
    const call = JSON.parse(String(init?.body));
    calls.push(call);
    if (call.action === "findNotes") {
      return Response.json({ result: Array.from({ length: count }, (_, id) => id), error: null });
    }
    const ids: number[] = call.params.notes;
    return ids.includes(failsAt)
      ? Response.json({ result: null, error: "collection is not available" })
      : Response.json({
          result: ids.map((noteId) => ({
            noteId,
            tags: ["w2d"],
            cards: [noteId + 1000],
            fields: {
              Word: { value: `word ${noteId}`, order: 0 },
              Senses: { value: "", order: 1 },
            },
          })),
          error: null,
        });
  });
  return { calls, fetch };
}

function read(fetch: typeof globalThis.fetch) {
  return readNotes({ deck: "w2d::English" }, NOTE_TYPE, { fetch });
}

describe("readNotes", () => {
  it("looks only in this deck, without nested ones, and only for this note type", async () => {
    const { calls, fetch } = anki(1);
    await read(fetch);

    expect(calls[0]?.params.query).toBe(
      String.raw`deck:"w2d\:\:English" -deck:"w2d\:\:English\:\:*" (note:"words2deck English")`,
    );
  });

  it("gives the fields of every note as they are in Anki", async () => {
    expect(await read(anki(1).fetch)).toEqual({
      ok: true,
      value: [{ id: 0, tags: ["w2d"], cards: [1000], fields: { Word: "word 0", Senses: "" } }],
    });
  });

  it("asks for many notes in portions and returns all of them", async () => {
    const { calls, fetch } = anki(250);
    const notes = await read(fetch);

    expect(notes.ok && notes.value.map(({ id }) => id)).toEqual(
      Array.from({ length: 250 }, (_, id) => id),
    );
    const portions = calls.flatMap(({ params }) => params.notes?.length ?? []);
    expect(Math.max(...portions)).toBeLessThanOrEqual(100);
  });

  it("does not ask for notes when there are none", async () => {
    const { calls, fetch } = anki(0);

    expect(await read(fetch)).toEqual({ ok: true, value: [] });
    expect(calls.map(({ action }) => action)).toEqual(["findNotes"]);
  });

  it("gives an error instead of a part of the notes", async () => {
    expect(await read(anki(250, 220).fetch)).toMatchObject({
      ok: false,
      error: { code: "rejected" },
    });
  });
});
