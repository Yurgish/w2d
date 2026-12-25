import { expect, it, vi } from "vitest";
import { readNotesById } from "./read-notes-by-id.ts";

it("leaves out the notes that are not in Anki any more", async () => {
  const saved = { noteId: 7, tags: [], fields: { Word: { value: "Haus" } }, cards: [70] };
  const fetch = vi.fn<typeof globalThis.fetch>(async () =>
    Response.json({ result: [{}, saved], error: null }),
  );

  expect(await readNotesById({}, [6, 7], { fetch })).toEqual({
    ok: true,
    value: [{ id: 7, tags: [], fields: { Word: "Haus" }, cards: [70] }],
  });
});
