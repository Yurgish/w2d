import { describe, expect, it, vi } from "vitest";
import { listModels } from "./list-models.ts";

const BASE_URL = "https://example.com/v1";
const API_KEY = "secret-key";

function reply(status: number, body: unknown) {
  return vi.fn<typeof globalThis.fetch>(async () => Response.json(body, { status }));
}

describe("listModels", () => {
  it("sends the key and returns the names without the Gemini prefix", async () => {
    const fetch = reply(200, {
      object: "list",
      data: [{ id: "models/gemini-x" }, { id: "gemma3" }],
    });

    expect(await listModels(BASE_URL, { apiKey: API_KEY, fetch })).toEqual({
      ok: true,
      value: ["gemini-x", "gemma3"],
    });
    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(url).toBe(`${BASE_URL}/models`);
    expect(new Headers(init?.headers).get("authorization")).toBe(`Bearer ${API_KEY}`);
  });

  it("sends no key to a local server", async () => {
    const fetch = reply(200, { data: [] });
    await listModels(BASE_URL, { fetch });
    expect(new Headers(fetch.mock.calls[0]?.[1]?.headers).has("authorization")).toBe(false);
  });

  it("reads a wrong Gemini key from its 400 answer and hides the key", async () => {
    const fetch = reply(400, [
      { error: { message: `API key not valid: ${API_KEY}. Please pass a valid API key.` } },
    ]);
    const result = await listModels(BASE_URL, { apiKey: API_KEY, fetch });

    expect(result).toMatchObject({ error: { code: "unauthorized" } });
    expect(JSON.stringify(result)).not.toContain(API_KEY);
  });

  it("reports a server that does not answer as unavailable", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () => {
      throw new TypeError("fetch failed");
    });
    expect(await listModels(BASE_URL, { fetch })).toMatchObject({
      error: { code: "unavailable", message: "fetch failed" },
    });
  });

  it("rejects an answer that is not a list of models", async () => {
    expect(await listModels(BASE_URL, { fetch: reply(200, { models: [] }) })).toMatchObject({
      error: { code: "invalid_response" },
    });
  });
});
