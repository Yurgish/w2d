import { expect, it, vi } from "vitest";
import { listVoices } from "./list-voices.ts";

const digest = (char: string) => `sha256:${char.repeat(64)}`;
const asset = (name: string, digestValue: string | null = digest("a")) => ({
  name,
  browser_download_url: `https://github.com/x/${name}`,
  size: 100,
  digest: digestValue,
});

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
  const fetch = vi.fn<typeof globalThis.fetch>(async () => Response.json(release));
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
      }),
      expect.objectContaining({ key: "de_DE-thorsten-high", language: "de-DE", quality: "high" }),
    ],
  });
  expect(fetch.mock.calls[0]?.[1]).toEqual({ headers: { "User-Agent": "test" } });
});

it("reports when GitHub does not answer", async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response(null, { status: 403 }));

  expect(await listVoices("test", fetch)).toMatchObject({ error: { code: "unavailable" } });
});
