import { describe, expect, it, vi } from "vitest";
import { checkAnki } from "./check-anki.ts";

const reply = (body: unknown) => vi.fn<typeof globalThis.fetch>(async () => Response.json(body));

describe("checkAnki", () => {
  it("only asks for the version", async () => {
    const fetch = reply({ result: 6, error: null });
    expect(await checkAnki({}, { fetch })).toEqual({ ok: true, value: 6 });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body))).toMatchObject({ action: "version" });
  });

  it("tells a missing key from a closed Anki", async () => {
    const locked = reply({ result: null, error: "valid api key must be provided" });
    const closed = vi
      .fn<typeof globalThis.fetch>()
      .mockRejectedValue(new TypeError("fetch failed"));

    expect(await checkAnki({}, { fetch: locked })).toMatchObject({
      error: { code: "unauthorized" },
    });
    expect(await checkAnki({}, { fetch: closed })).toMatchObject({
      error: { code: "unavailable" },
    });
  });
});
