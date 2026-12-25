import { expect, it, vi } from "vitest";
import { updateNote } from "./update-note.ts";

const note = {
  id: 7,
  tags: ["w2d", "exam"],
  fields: { Word: "Haus", Senses: "old", W2dMeta: "old meta" },
  cards: [70, 71],
};
const next = { Senses: "Häuser".normalize("NFC"), W2dMeta: "new meta" };

/** Anki with one note; `after` is what else happens to the note when it is written. */
function anki(after: (saved: typeof note) => void = () => undefined) {
  const saved = structuredClone(note);
  const actions: string[] = [];
  const fetch = vi.fn<typeof globalThis.fetch>(async (_url, init) => {
    const { action, params } = JSON.parse(String(init?.body));
    actions.push(action);
    if (action === "updateNoteFields") {
      Object.assign(saved.fields, params.note.fields);
      after(saved);
      return Response.json({ result: null, error: null });
    }
    const fields = Object.fromEntries(
      Object.entries(saved.fields).map(([name, value]) => [name, { value, order: 0 }]),
    );
    const result = [{ noteId: saved.id, tags: saved.tags, fields, cards: saved.cards }];
    return Response.json({ result, error: null });
  });
  return { saved, actions, fetch };
}

it("writes only the given fields", async () => {
  const { saved, fetch } = anki();

  expect(await updateNote({}, note, next, { fetch })).toEqual({ ok: true, value: undefined });
  expect(saved).toEqual({ ...note, fields: { Word: "Haus", ...next } });
  expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body)).params).toEqual({
    note: { id: 7, fields: next },
  });
});

it("reads the note again, and an accent may be written in another way", async () => {
  const { actions, fetch } = anki((saved) => {
    saved.fields.Senses = saved.fields.Senses.normalize("NFD");
  });

  expect(await updateNote({}, note, next, { fetch })).toMatchObject({ ok: true });
  expect(actions).toEqual(["updateNoteFields", "notesInfo"]);
});

it.each([
  ["the text is not saved", { fields: { ...note.fields, W2dMeta: "new meta" } }, "Senses"],
  ["a card is gone", { cards: [70] }, "cards"],
  ["another card is there", { cards: [70, 72] }, "cards"],
])("says it when %s", async (_, wrong, what) => {
  const { fetch } = anki((saved) => Object.assign(saved, wrong));

  expect(await updateNote({}, note, next, { fetch })).toMatchObject({
    ok: false,
    error: { code: "rejected", message: expect.stringContaining(what) },
  });
});

it("gives the error of Anki", async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () =>
    Response.json({ result: null, error: "note was not found: 7" }),
  );

  expect(await updateNote({}, note, next, { fetch })).toMatchObject({
    error: { message: "note was not found: 7" },
  });
  expect(fetch).toHaveBeenCalledTimes(1);
});
