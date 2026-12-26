import { createHash } from "node:crypto";
import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ok } from "@w2d/core";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { loadCachedFile } from "./load-cached-file.ts";

const data = new Uint8Array([1, 2, 3]);
const sha256 = createHash("sha256").update(data).digest("base64");
const file = { name: "a.bin", url: "https://x/a.bin", sha256 };

let root: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(() => rm(root, { recursive: true }));

it("downloads the file once and leaves nothing else in the folder", async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response(data));
  const folder = join(root, "new");
  expect(await loadCachedFile(folder, file, fetch)).toEqual(ok(data));
  const again = await loadCachedFile(folder, file, fetch);

  expect(again.ok && [...again.value]).toEqual([1, 2, 3]);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(await readdir(folder)).toEqual(["a.bin"]);
});

it("downloads a broken file again", async () => {
  await writeFile(join(root, "a.bin"), "broken");
  const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response(data));
  expect(await loadCachedFile(root, file, fetch)).toEqual(ok(data));
});

it.each([
  ["another content", async () => new Response(new Uint8Array([9]))],
  ["an HTTP error", async () => new Response(null, { status: 404 })],
  ["no network", () => Promise.reject(new Error("offline"))],
])("saves nothing after %s", async (_name, fetch) => {
  expect(await loadCachedFile(root, file, fetch)).toMatchObject({ ok: false });
  expect(await readdir(root)).toEqual([]);
});
