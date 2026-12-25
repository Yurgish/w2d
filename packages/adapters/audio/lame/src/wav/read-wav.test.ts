import { expect, it } from "vitest";
import { buildWav } from "#testing/build-wav.ts";
import { readWav } from "./read-wav.ts";

it("reads every channel and skips other chunks", () => {
  const left = Int16Array.of(1, -2, 3);
  const right = Int16Array.of(-4, 5, -6);

  expect(readWav(buildWav(22050, [left, right]))).toEqual({
    ok: true,
    value: { sampleRate: 22050, channels: [left, right] },
  });
});

it.each([
  ["another format", Uint8Array.from("ID3 not a wav at all", (char) => char.charCodeAt(0))],
  ["8-bit samples", buildWav(8000, [Int16Array.of(1)], 8)],
])("refuses %s", (_name, data) => {
  expect(readWav(data).ok).toBe(false);
});
