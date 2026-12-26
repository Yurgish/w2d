import { randomBytes } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { ArchiveFile } from "#fetch/download.types.ts";

/**
 * Writes the files next to `folder` and then puts them in its place,
 * so `folder` never holds half of them, even if the program is stopped.
 */
export async function installFiles(folder: string, files: readonly ArchiveFile[]): Promise<void> {
  const temporary = `${folder}.${randomBytes(4).toString("hex")}.tmp`;
  try {
    for (const { path, data } of files) {
      const target = join(temporary, ...path.split("/"));
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, data);
    }
    await rm(folder, { recursive: true, force: true });
    await rename(temporary, folder);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}
