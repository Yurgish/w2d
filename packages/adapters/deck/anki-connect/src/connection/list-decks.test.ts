import { expect, it, vi } from "vitest";
import { listDecks } from "./list-decks.ts";

it("asks Anki for the names of its decks", async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () =>
    Response.json({ result: ["Default", "w2d::English"], error: null }),
  );
  expect(await listDecks({}, { fetch })).toEqual({ ok: true, value: ["Default", "w2d::English"] });
  expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body))).toMatchObject({
    action: "deckNames",
  });
});
