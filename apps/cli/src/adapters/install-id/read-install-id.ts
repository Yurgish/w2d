import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const INSTALL_ID = /^[0-9a-f]{12}$/;

/** Creates the id on the first call. `undefined` if the file cannot be read or written. */
export async function readInstallId(path: string): Promise<string | undefined> {
  const saved = await readSaved(path);
  if (saved !== undefined) {
    return saved;
  }
  const id = randomBytes(6).toString("hex");
  try {
    await mkdir(dirname(path), { recursive: true });
    // Another window may have written its id first: then that one is kept.
    await writeFile(path, `${id}\n`, { flag: "wx" });
    return id;
  } catch {
    return readSaved(path);
  }
}

async function readSaved(path: string): Promise<string | undefined> {
  try {
    const text = (await readFile(path, "utf8")).trim();
    return INSTALL_ID.test(text) ? text : undefined;
  } catch {
    return undefined;
  }
}
