import { createHash } from "node:crypto";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { ok } from "@w2d/core";
import { createTar } from "nanotar";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { installNpmPackages } from "./install-npm-packages.ts";

const archive = new Uint8Array(gzipSync(createTar([{ name: "package/index.js", data: "x" }])));
const sha512 = createHash("sha512").update(archive).digest("base64");
const native = { name: "@a/native", version: "1.0.0", sha512 };
const wrapper = { name: "wrapper", version: "2.0.0", sha512 };

let root: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(() => rm(root, { recursive: true }));

it("puts packages next to each other, as npm does", async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response(archive));

  expect(await installNpmPackages(root, [native, wrapper], fetch)).toEqual(ok(undefined));
  expect(fetch.mock.calls.map(([url]) => url)).toEqual([
    "https://registry.npmjs.org/@a/native/-/native-1.0.0.tgz",
    "https://registry.npmjs.org/wrapper/-/wrapper-2.0.0.tgz",
  ]);
  const modules = join(root, "node_modules");
  expect(await readFile(join(modules, "@a", "native", "index.js"), "utf8")).toBe("x");
  expect(await readFile(join(modules, "wrapper", "index.js"), "utf8")).toBe("x");
});

it("does not install the next package after a failed one", async () => {
  const broken = { ...native, sha512: "another" };
  const fetch = async () => new Response(archive);

  expect(await installNpmPackages(root, [broken, wrapper], fetch)).toMatchObject({
    error: { code: "corrupted" },
  });
  expect(await readdir(root)).toEqual([]);
});
