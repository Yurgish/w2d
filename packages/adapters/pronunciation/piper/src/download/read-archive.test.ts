import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { createTar } from "nanotar";
import { expect, it } from "vitest";
import { readArchive } from "./read-archive.ts";

const text = (data: Uint8Array | undefined) => new TextDecoder().decode(data);

it("reads a gzipped package without its top folder", () => {
  const tar = createTar([
    { name: "package/" },
    { name: "package/index.js", data: "module.exports = 1" },
  ]);
  const files = readArchive(gzipSync(tar), "gzip");

  expect(files.ok && files.value.map(({ path }) => path)).toEqual(["index.js"]);
  expect(files.ok && text(files.value[0]?.data)).toBe("module.exports = 1");
});

it("reads an archive that Node unpacks into a shared buffer", () => {
  const { poolSize } = Buffer;
  const archive = gzipSync(createTar([{ name: "package/index.js", data: "x" }]));
  try {
    // Newer Node versions have this size; the allocation moves the archive away from the start.
    Buffer.poolSize = 65_536;
    Buffer.allocUnsafe(20_000).fill(1);

    expect(readArchive(archive, "gzip")).toMatchObject({ value: [{ path: "index.js" }] });
  } finally {
    Buffer.poolSize = poolSize;
  }
});

it("reads a bzip2 archive", () => {
  const data = readFileSync(new URL("fixtures/voice.tar.bz2", import.meta.url));
  const files = readArchive(new Uint8Array(data), "bzip2");

  expect(files.ok && files.value.map(({ path }) => path).toSorted()).toEqual([
    "espeak-ng-data/phontab",
    "tokens.txt",
  ]);
});

it.each(["package/../../evil.js", "package/C:/evil.js"])("refuses the path %s", (name) => {
  const tar = createTar([{ name, data: "x" }]);

  expect(readArchive(gzipSync(tar), "gzip")).toMatchObject({ error: { code: "unsafe" } });
});

it("refuses what is not an archive", () => {
  expect(readArchive(new Uint8Array([1, 2, 3]), "bzip2")).toMatchObject({
    error: { code: "corrupted" },
  });
});
