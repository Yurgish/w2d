import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { err, ok } from "@w2d/core";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { engineFolder } from "#engine/load-engine.ts";
import { createLightOcrReader } from "./create-light-ocr-reader.ts";

const image = new Uint8Array([1]);
const system = "win32-x64";

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(() => rm(folder, { recursive: true }));

const mainPackage = () => join(engineFolder(folder), "node_modules", "@arcships", "light-ocr");

/** Stands in for the downloaded engine; `answer` is the body of `recognizeEncoded`. */
async function installFakeEngine(answer: string): Promise<void> {
  await mkdir(mainPackage(), { recursive: true });
  await writeFile(join(mainPackage(), "package.json"), '{ "main": "index.cjs" }');
  await writeFile(
    join(mainPackage(), "index.cjs"),
    `exports.createEngine = async () => ({
      async recognizeEncoded() { ${answer} },
      async close() { require("node:fs").writeFileSync(__dirname + "/closed", ""); },
    });`,
  );
}

it("reads with the installed engine, downloads nothing, and closes it", async () => {
  await installFakeEngine(`return { lines: [{ text: "Right.", box: [
    { x: 0, y: 0 }, { x: 9, y: 0 }, { x: 9, y: 9 }, { x: 0, y: 9 },
  ] }] };`);
  const fetch = vi.fn<typeof globalThis.fetch>();

  const reader = createLightOcrReader({ folder, system, fetch });
  expect(await reader.readText(image, "en")).toEqual(ok("Right."));
  expect(fetch).not.toHaveBeenCalled();
  expect(await readdir(mainPackage())).toContain("closed");
});

it.each([
  ["invalid_image", "not_an_image"],
  ["inference_failed", "unavailable"],
])("turns %s into %s", async (code, expected) => {
  await installFakeEngine(`throw Object.assign(new Error("broken"), { code: "${code}" });`);
  const reader = createLightOcrReader({ folder, system, fetch });
  expect(await reader.readText(image, "en")).toMatchObject({ error: { code: expected } });
});

it("says why it could not be downloaded", async () => {
  const offline = async () => {
    throw new Error("offline");
  };
  const reader = createLightOcrReader({ folder, system, fetch: offline });
  expect(await reader.readText(image, "en")).toMatchObject(err({ code: "unavailable" }));
});
