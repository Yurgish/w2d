import { expect, it, vi } from "vitest";
import { exportDeck } from "./export-deck.ts";

function anki(result: unknown, error: string | null = null) {
  return vi.fn<typeof globalThis.fetch>(async () => Response.json({ result, error }));
}

it("asks Anki to save the deck with the schedule of its cards", async () => {
  const fetch = anki(true);

  expect(await exportDeck({ deck: "English" }, "/copies/1.apkg", { fetch })).toEqual({
    ok: true,
    value: undefined,
  });
  expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body))).toMatchObject({
    action: "exportPackage",
    params: { deck: "English", path: "/copies/1.apkg", includeSched: true },
  });
});

it("fails when Anki answers that it saved nothing", async () => {
  expect(await exportDeck({ deck: "English" }, "/1.apkg", { fetch: anki(false) })).toMatchObject({
    ok: false,
    error: { code: "rejected" },
  });
});

it("waits longer than for other answers", async () => {
  const timeout = vi.spyOn(AbortSignal, "timeout");
  await exportDeck({ deck: "English", timeoutMs: 1000 }, "/1.apkg", { fetch: anki(true) });

  expect(timeout.mock.calls[0]?.[0]).toBeGreaterThanOrEqual(60_000);
  timeout.mockRestore();
});
