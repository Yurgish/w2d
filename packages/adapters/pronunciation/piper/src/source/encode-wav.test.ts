import { expect, it } from "vitest";
import { encodeWav } from "./encode-wav.ts";

it("writes 16-bit samples after a WAV header", () => {
  const wav = encodeWav(Float32Array.of(0, 1, -1, 2), 22050);
  const view = new DataView(wav.buffer);

  expect(new TextDecoder().decode(wav.subarray(0, 4))).toBe("RIFF");
  expect(view.getUint32(24, true)).toBe(22050);
  expect([0, 1, 2, 3].map((index) => view.getInt16(44 + index * 2, true))).toEqual([
    0, 32767, -32767, 32767,
  ]);
});
