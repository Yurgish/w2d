import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { readInstallId } from "./read-install-id.ts";

let folder: string;
let path: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  path = join(folder, "w2d", "install-id");
});
afterEach(() => rm(folder, { recursive: true }));

it("creates the id once and then reads it", async () => {
  const first = await readInstallId(path);

  expect(first).toMatch(/^[0-9a-f]{12}$/);
  expect(await readInstallId(path)).toBe(first);
  expect((await readFile(path, "utf8")).trim()).toBe(first);
});

it("gives up on a file that it cannot use", async () => {
  await writeFile(join(folder, "install-id"), "not an id\n");

  expect(await readInstallId(join(folder, "install-id"))).toBeUndefined();
});
