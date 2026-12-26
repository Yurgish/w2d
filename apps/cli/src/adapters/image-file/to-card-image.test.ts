import { err, ok } from "@w2d/core";
import { expect, it } from "vitest";
import { toCardImage } from "./to-card-image.ts";

it.each([
  ["png", [0x89, 0x50, 0x4e, 0x47]],
  ["jpg", [0xff, 0xd8, 0xff, 0xe1]],
  ["gif", [...Buffer.from("GIF89a")]],
  ["webp", [...Buffer.from("RIFF1234WEBP")]],
])("finds out that it is %s", (extension, bytes) => {
  const data = new Uint8Array(bytes);
  expect(toCardImage(data)).toEqual(ok({ data, extension }));
});

it("refuses a big picture and an unknown format", () => {
  expect(toCardImage(new Uint8Array(5 * 1024 * 1024 + 1))).toEqual(err("too_big"));
  expect(toCardImage(new Uint8Array([1, 2, 3]))).toEqual(err("unknown_format"));
});
