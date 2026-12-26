import { expect, it } from "vitest";
import { chooseImageReader } from "./choose-image-reader.ts";

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
const webp = new Uint8Array(Buffer.from("RIFF1234WEBP"));

it.each([
  ["the better reader for a PNG in English", png, "en", "win32-x64", /85 MB/u],
  ["Tesseract for Ukrainian", png, "uk", "win32-x64", /6 MB/u],
  ["Tesseract for a WebP", webp, "en", "win32-x64", /6 MB/u],
  ["Tesseract for a system without a build", png, "en", "freebsd-x64", /6 MB/u],
])("takes %s", (_name, image, language, system, download) => {
  expect(chooseImageReader(image, language, "no-such-folder", system).download).toMatch(download);
});
