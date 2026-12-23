import { describe, expect, it, vi } from "vitest";
import neko from "#wiktionary/fixtures/neko.json" with { type: "json" };
import record from "#wiktionary/fixtures/record.json" with { type: "json" };
import { createWikimediaSource } from "./create-wikimedia-source.ts";

const noPage = { error: { code: "missingtitle", info: "The page does not exist." } };
const noFile = { query: { pages: [{ title: "File:X.ogg", missing: true }] } };
const files = (...titles: string[]) => ({ query: { search: titles.map((title) => ({ title })) } });
const page = (html: string) => ({ parse: { text: `<div class="mw-parser-output">${html}</div>` } });
const silent = page(
  '<div class="mw-heading"><h2>German</h2></div><div class="mw-heading"><h3>Pronunciation</h3></div>' +
    '<ul><li><span class="IPA">/kɪnt/</span></li></ul><div class="mw-heading"><h3>Noun</h3></div>',
);

function setup(...replies: (Response | Error | object)[]) {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => {
    const reply = replies.shift();
    if (reply === undefined || reply instanceof Error) {
      throw reply ?? new Error("Unexpected extra request");
    }
    return reply instanceof Response ? reply : Response.json(reply);
  });
  const source = createWikimediaSource({ userAgent: "test (https://example.org)" }, { fetch });
  const param = (call: number, name: string) =>
    new URL(String(fetch.mock.calls[call]?.[0])).searchParams.get(name);
  return { source, fetch, param };
}

const kind = { lemma: "Kind", language: "de" };

describe("findWord", () => {
  it("takes everything from Wiktionary in one request", async () => {
    const { source, fetch, param } = setup(record);
    const found = await source.findWord({ lemma: "record", language: "en" });
    expect(found).toMatchObject({ ok: true, value: { isComplete: true } });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(param(0, "page")).toBe("record");
    expect(fetch.mock.calls[0]?.[1]?.headers).toEqual({
      "User-Agent": "test (https://example.org)",
    });
  });

  it("looks for a missing recording on Commons by the file name", async () => {
    const { source, param } = setup(silent, { query: { pages: [{ title: "File:De-Kind.ogg" }] } });
    expect(await source.findWord(kind)).toMatchObject({
      value: {
        pronunciations: [
          {
            partsOfSpeech: ["noun"],
            transcriptions: [{ ipa: "/kɪnt/" }],
            recordings: [{ id: "De-Kind.ogg", accent: null }],
          },
        ],
      },
    });
    expect(param(1, "titles")).toBe("File:De-Kind.ogg");
  });

  it("then looks in Lingua Libre and skips longer phrases", async () => {
    const { source } = setup(
      noPage,
      noFile,
      files(
        "File:LL-Q188 (deu)-Natschoba-ein Kind.wav",
        "File:LL-Q188 (deu)-Djknusper-Kind.wav",
        "File:LL-Q188 (deu)-Djknusper-Kindheit.wav",
      ),
    );
    expect(await source.findWord(kind)).toMatchObject({
      value: { pronunciations: [{ recordings: [{ id: "LL-Q188 (deu)-Djknusper-Kind.wav" }] }] },
    });
  });

  it("does not guess which pronunciation a file on Commons has", async () => {
    const { source, fetch } = setup(neko);
    await source.findWord({ lemma: "猫", language: "ja" });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("returns null for an unknown word", async () => {
    const { source } = setup(noPage, noFile, files());
    expect(await source.findWord(kind)).toEqual({ ok: true, value: null });
  });

  it("marks the answer as incomplete when only Commons fails", async () => {
    const { source } = setup(silent, new Error("timeout"));
    expect(await source.findWord(kind)).toMatchObject({
      value: { pronunciations: [{ recordings: [] }], isComplete: false },
    });
  });

  it("repeats a request refused for a short time", async () => {
    vi.useFakeTimers();
    const busy = new Response("", { status: 429, headers: { "Retry-After": "1" } });
    const { source } = setup(busy, record);
    const found = source.findWord({ lemma: "record", language: "en" });
    await vi.advanceTimersByTimeAsync(1000);
    expect((await found).ok).toBe(true);
    vi.useRealTimers();
  });

  it.each([
    [new Response("", { status: 429, headers: { "Retry-After": "60" } }), "rate_limited"],
    [new Response("", { status: 403 }), "unavailable"],
    [new Error("fetch failed"), "unavailable"],
    [{ parse: {} }, "invalid_response"],
    [{ error: { code: "internal_api_error", info: "Oops" } }, "unavailable"],
  ])("reports a failure without repeating: %j", async (reply, code) => {
    const { source, fetch } = setup(reply);
    expect(await source.findWord(kind)).toMatchObject({ ok: false, error: { code } });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe("loadRecording", () => {
  const recording = { id: "LL-Q188 (deu)-Djknusper-Kind.wav", accent: null, synthetic: false };
  const info = (changes: object) => ({
    query: {
      pages: [
        {
          videoinfo: [
            {
              descriptionurl: "https://commons.wikimedia.org/wiki/File:Kind.wav",
              derivatives: [
                { src: "https://upload.wikimedia.org/Kind.wav.ogg", transcodekey: "ogg" },
                { src: "https://upload.wikimedia.org/Kind.wav.mp3", transcodekey: "mp3" },
              ],
              extmetadata: {
                Artist: { value: 'Speaker: <a href="#">Djknusper</a>\nRecorder: Someone' },
                LicenseShortName: { value: "CC BY-SA 4.0" },
              },
              ...changes,
            },
          ],
        },
      ],
    },
  });

  it("downloads the MP3 with its author and license", async () => {
    const { source, fetch } = setup(info({}), new Response(new Uint8Array([1, 2])));
    expect(await source.loadRecording(recording)).toEqual({
      ok: true,
      value: {
        data: new Uint8Array([1, 2]),
        extension: "mp3",
        author: "Djknusper",
        license: "CC BY-SA 4.0",
        pageUrl: "https://commons.wikimedia.org/wiki/File:Kind.wav",
        synthetic: false,
      },
    });
    expect(fetch.mock.calls[1]?.[0]).toBe("https://upload.wikimedia.org/Kind.wav.mp3");
  });

  it("works without metadata", async () => {
    const { source } = setup(info({ extmetadata: [] }), new Response(new Uint8Array([1])));
    expect(await source.loadRecording(recording)).toMatchObject({
      value: { author: null, license: null },
    });
  });

  it("reports a file without an MP3", async () => {
    const { source } = setup(info({ derivatives: [] }));
    expect(await source.loadRecording(recording)).toMatchObject({
      error: { code: "invalid_response" },
    });
  });
});
