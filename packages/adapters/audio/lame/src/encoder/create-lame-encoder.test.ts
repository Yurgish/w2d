import type { AudioFile } from "@w2d/core";
import { expect, it } from "vitest";
import { buildWav, tone } from "#testing/build-wav.ts";
import { createLameEncoder } from "./create-lame-encoder.ts";

const wav = (data: Uint8Array): AudioFile => ({
  data,
  extension: "wav",
  author: "Piper",
  license: "CC0",
  pageUrl: null,
  synthetic: true,
});

it("turns a WAV file into a smaller MP3 and keeps its credits", async () => {
  const data = buildWav(22050, [tone(22050, 1)]);
  const encoded = await createLameEncoder().encode(wav(data));

  expect(encoded).toMatchObject({
    ok: true,
    value: { extension: "mp3", author: "Piper", license: "CC0", synthetic: true },
  });
  const mp3 = encoded.ok ? encoded.value.data : new Uint8Array();
  // Every MP3 frame starts with 11 set bits.
  expect([mp3[0], (mp3[1] ?? 0) & 0xe0]).toEqual([0xff, 0xe0]);
  expect(mp3.length).toBeLessThan(data.length / 5);
});

it("refuses what it cannot read", async () => {
  const ogg = { ...wav(new Uint8Array([1])), extension: "ogg" };

  expect(await createLameEncoder().encode(ogg)).toMatchObject({ error: { code: "unsupported" } });
  expect(await createLameEncoder().encode(wav(new Uint8Array([1])))).toMatchObject({
    error: { code: "unsupported" },
  });
});
