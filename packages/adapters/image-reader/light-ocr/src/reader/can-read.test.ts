import { expect, it } from "vitest";
import { canRead } from "./can-read.ts";

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d]);
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe1]);
const webp = new Uint8Array(Buffer.from("RIFF1234WEBP"));
const gif = new Uint8Array(Buffer.from("GIF89a"));

it.each([
  ["a PNG in English", png, "en-GB", "win32-x64", true],
  ["a JPEG in Chinese", jpeg, "zh-TW", "linux-arm64-musl", true],
  ["a WebP", webp, "en", "win32-x64", false],
  ["a GIF", gif, "en", "win32-x64", false],
  ["Ukrainian", png, "uk", "win32-x64", false],
  ["Korean", png, "ko", "win32-x64", false],
  ["Greek", png, "el", "win32-x64", false],
  ["a system without a build", png, "en", "freebsd-x64", false],
])("knows about %s", (_name, image, language, system, expected) => {
  expect(canRead(image, language, system)).toBe(expected);
});
