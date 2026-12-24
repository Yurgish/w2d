import { expect, it, vi } from "vitest";
import { listVoices } from "./list-voices.ts";

const digest = (char: string) => `sha256:${char.repeat(64)}`;
const asset = (name: string, digestValue: string | null = digest("a")) => ({
  name,
  browser_download_url: `https://github.com/x/${name}`,
  size: 100,
  digest: digestValue,
});

const JOE = "https://rhasspy.github.io/piper-samples/samples/en/en_US/joe/medium";
const samples = { "en_US-joe-medium": { num_speakers: 2 } };

it("takes the int8 copy and leaves out what it cannot check or read", async () => {
  const release = {
    assets: [
      asset("vits-piper-en_US-joe-medium.tar.bz2", digest("b")),
      asset("vits-piper-en_US-joe-medium-int8.tar.bz2", digest("c")),
      asset("vits-piper-de_DE-thorsten-high.tar.bz2", digest("d")),
      asset("vits-piper-en_GB-alba-medium.tar.bz2", null),
      asset("vits-piper-en_US-glados.tar.bz2"),
      asset("kokoro-en-v0_19.tar.bz2"),
    ],
  };
  const fetch = vi.fn<typeof globalThis.fetch>(async (url) =>
    Response.json(String(url).endsWith("voices.json") ? samples : release),
  );
  const voices = await listVoices("test", fetch);

  expect(voices).toEqual({
    ok: true,
    value: [
      expect.objectContaining({
        key: "en_US-joe-medium",
        language: "en-US",
        name: "joe",
        quality: "medium",
        sha256: "c".repeat(64),
        speakers: [
          { name: "0", sample: `${JOE}/speaker_0.mp3` },
          { name: "1", sample: `${JOE}/speaker_1.mp3` },
        ],
      }),
      expect.objectContaining({ key: "de_DE-thorsten-high", speakers: undefined }),
    ],
  });
  expect(fetch.mock.calls.map(([, init]) => init)).toEqual([
    { headers: { "User-Agent": "test" } },
    { headers: { "User-Agent": "test" } },
  ]);
});

it("reports when GitHub does not answer", async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response(null, { status: 403 }));

  expect(await listVoices("test", fetch)).toMatchObject({ error: { code: "unavailable" } });
});
