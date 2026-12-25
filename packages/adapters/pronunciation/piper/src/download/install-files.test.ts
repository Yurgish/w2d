import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { installFiles } from "./install-files.ts";

let root: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(() => rm(root, { recursive: true }));

it("replaces the old folder and leaves nothing else next to it", async () => {
  const folder = join(root, "voices", "a");
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, "old.txt"), "old");

  await installFiles(folder, [{ path: "sub/new.txt", data: new TextEncoder().encode("new") }]);

  expect(await readFile(join(folder, "sub", "new.txt"), "utf8")).toBe("new");
  expect(await readdir(folder)).toEqual(["sub"]);
  expect(await readdir(join(root, "voices"))).toEqual(["a"]);
});
