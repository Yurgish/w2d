import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { downloadVerified } from "@w2d/download";
import { errorMessage } from "#shared/error-message.ts";
import type { CachedFile } from "./cached-file.types.ts";

/** Downloads the file once. A file with a wrong checksum is never used, also one from the folder. */
export async function loadCachedFile(
  folder: string,
  { name, url, sha256 }: CachedFile,
  fetchFn: typeof fetch,
): Promise<Result<Uint8Array, { message: string }>> {
  const path = join(folder, name);
  const saved = await readFile(path).catch(() => undefined);
  if (saved && hashOf(saved) === sha256) {
    return ok(saved);
  }
  const checksum = { algorithm: "sha256", digest: sha256, encoding: "base64" } as const;
  const data = await downloadVerified(url, checksum, fetchFn);
  if (!data.ok) {
    return data;
  }
  try {
    await save(folder, path, data.value);
    return data;
  } catch (error) {
    return err({ message: `${path}: ${errorMessage(error)}` });
  }
}

/** Under another name first, so a second window never sees half of the file. */
async function save(folder: string, path: string, data: Uint8Array): Promise<void> {
  const temporary = `${path}.${randomBytes(4).toString("hex")}.tmp`;
  await mkdir(folder, { recursive: true });
  await writeFile(temporary, data);
  await rename(temporary, path);
}

function hashOf(data: Uint8Array): string {
  return createHash("sha256").update(data).digest("base64");
}
