import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import { ENGINE_FILE } from "./engine-file.ts";

it("is the same file as in the installed package", async () => {
  const installed = import.meta.resolve("tesseract.js-core/tesseract-core-simd-lstm.wasm");
  const sha256 = createHash("sha256")
    .update(await readFile(new URL(installed)))
    .digest("base64");
  expect(ENGINE_FILE.sha256).toBe(sha256);

  const manifest = await readFile(new URL("package.json", installed), "utf8");
  expect(ENGINE_FILE.url).toContain(`@${JSON.parse(manifest).version}/`);
});
