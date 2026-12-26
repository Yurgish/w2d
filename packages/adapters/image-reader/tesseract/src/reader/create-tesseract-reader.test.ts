import { err, ok } from "@w2d/core";
import { expect, it, vi } from "vitest";
import type { LoadDataFile } from "#data/data-file.types.ts";
import { createTesseractReader } from "./create-tesseract-reader.ts";

const image = new Uint8Array([1]);

it.each([
  ["en-GB", "eng"],
  ["uk", "ukr"],
  ["zh-Hans", "chi_sim"],
  ["zh-TW", "chi_tra"],
])("asks for the data of %s", async (language, code) => {
  const loadFile = vi.fn<LoadDataFile>(async () => err({ message: "offline" }));
  expect(await createTesseractReader(loadFile).readText(image, language)).toEqual(
    err({ code: "unavailable", message: "offline" }),
  );
  expect(loadFile.mock.calls.map(([{ name }]) => name)).toEqual([
    "tesseract-core-7.0.0.wasm",
    `${code}.traineddata.gz`,
  ]);
});

it("loads nothing for an unknown language", async () => {
  const loadFile = vi.fn<LoadDataFile>();
  expect(await createTesseractReader(loadFile).readText(image, "tlh")).toMatchObject({
    error: { code: "unsupported_language" },
  });
  expect(loadFile).not.toHaveBeenCalled();
});

it("does not throw when the data is broken", async () => {
  const reader = createTesseractReader(async () => ok(new Uint8Array([1, 2, 3])));
  expect(await reader.readText(image, "en")).toMatchObject({ error: { code: "unavailable" } });
});
