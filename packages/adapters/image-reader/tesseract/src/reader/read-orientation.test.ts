import { expect, it } from "vitest";
import { readOrientation } from "./read-orientation.ts";

it.each([
  ["big-endian", [0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0], 6],
  ["little-endian", [0x12, 0x01, 3, 0, 1, 0, 0, 0, 8, 0, 0, 0], 8],
  ["no", [1, 2, 3], 1],
])("finds the %s orientation", (_name, tag, orientation) => {
  expect(readOrientation(new Uint8Array([0xff, 0xd8, 0xff, ...tag, 0xff]))).toBe(orientation);
});
