import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { createOpenAiCompatible } from "./create-openai-compatible.ts";

const request = {
  system: "Be a lexicographer",
  prompt: "bank",
  schema: z.object({ lemma: z.string() }),
};
const API_KEY = "secret-key";

/** The shape that users show on the forum of Gemini. */
const geminiLimit = {
  code: 429,
  message: "You exceeded your current quota",
  status: "RESOURCE_EXHAUSTED",
  details: [
    { "@type": "type.googleapis.com/google.rpc.Help", links: [] },
    { "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "31.5s" },
  ],
};

type Reply = { readonly status?: number; readonly body: unknown };

const answer = (content: string, finish_reason = "stop"): Reply => ({
  body: { choices: [{ index: 0, message: { role: "assistant", content }, finish_reason }] },
});

function setup({ status = 200, body }: Reply, apiKey?: string) {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => Response.json(body, { status }));
  const provider = createOpenAiCompatible(
    { baseUrl: "http://localhost:11434/v1", model: "test-model" },
    { apiKey, fetch },
  );
  return { fetch, provider };
}

async function run(provider: ReturnType<typeof createOpenAiCompatible>) {
  const result = provider.generateStructured(request);
  // Skips the pauses between retries.
  await vi.runAllTimersAsync();
  return result;
}

describe("createOpenAiCompatible", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("sends the model, both messages, and a strict JSON Schema", async () => {
    const { fetch, provider } = setup(answer('{"lemma":"bank"}'), API_KEY);
    await run(provider);

    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(url).toBe("http://localhost:11434/v1/chat/completions");
    expect(new Headers(init?.headers).get("authorization")).toBe(`Bearer ${API_KEY}`);
    expect(JSON.parse(String(init?.body))).toMatchObject({
      model: "test-model",
      messages: [
        { role: "system", content: "Be a lexicographer" },
        { role: "user", content: "bank" },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          strict: true,
          schema: { type: "object", required: ["lemma"], additionalProperties: false },
        },
      },
    });
  });

  it("sends no authorization header without a key", async () => {
    const { fetch, provider } = setup(answer('{"lemma":"bank"}'));
    await run(provider);

    expect(new Headers(fetch.mock.calls[0]?.[1]?.headers).has("authorization")).toBe(false);
  });

  it("returns the JSON without checking it against the schema", async () => {
    const { provider } = setup(answer('{"unexpected":1}'));

    expect(await run(provider)).toEqual({ ok: true, value: { unexpected: 1 } });
  });

  it.each([
    ["text instead of JSON", answer("Sorry, I cannot")],
    ["an answer cut off in the middle", answer('{"lemma":"ba', "length")],
  ])("reports %s as invalid_response", async (_name, reply) => {
    const { provider } = setup(reply);

    expect(await run(provider)).toMatchObject({ ok: false, error: { code: "invalid_response" } });
  });

  it.each([
    [401, { error: { message: "Invalid API Key" } }, "unauthorized"],
    // Real answer of Gemini to a wrong key.
    [400, [{ error: { code: 400, message: "Please pass a valid API key" } }], "unauthorized"],
    [429, { error: { message: "Quota exceeded" } }, "rate_limited"],
    [503, { error: { message: "Overloaded" } }, "unavailable"],
    [404, { error: { message: "Model not found" } }, "unavailable"],
  ])("maps HTTP %i %j to %s", async (status, body, code) => {
    const { provider } = setup({ status, body });
    const message = (Array.isArray(body) ? body[0] : body)?.error.message;

    expect(await run(provider)).toEqual({
      ok: false,
      error: { code, message: `${message} (HTTP ${status})` },
    });
  });

  it.each([
    ["the body of Gemini", [{ error: geminiLimit }], {}, 31_500],
    ["the header", { error: { message: "Slow down" } }, { "Retry-After": "20" }, 20_000],
  ])("reads the pause from %s", async (_name, body, headers, retryAfterMs) => {
    const { fetch, provider } = setup(answer("{}"));
    fetch.mockImplementation(async () => Response.json(body, { status: 429, headers }));

    expect(await run(provider)).toMatchObject({ error: { code: "rate_limited", retryAfterMs } });
  });

  it("reports a server that does not answer as unavailable", async () => {
    const { fetch, provider } = setup(answer("{}"));
    fetch.mockRejectedValue(new TypeError("fetch failed"));

    expect(await run(provider)).toMatchObject({ ok: false, error: { code: "unavailable" } });
  });

  it("never shows the API key in an error", async () => {
    const { provider } = setup(
      { status: 401, body: { error: { message: `Incorrect API key: ${API_KEY}` } } },
      API_KEY,
    );

    expect(await run(provider)).toEqual({
      ok: false,
      error: { code: "unauthorized", message: "Incorrect API key: *** (HTTP 401)" },
    });
  });
});
