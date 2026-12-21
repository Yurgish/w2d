import { appendFile } from "node:fs/promises";

// The lines may hold private sentences, so only the owner can read the file.
export const FILE_MODE = 0o600;

/** One JSON on a line. Only append: another window may be writing to the same file. */
export async function appendLines(path: string, values: readonly unknown[]): Promise<void> {
  const text = values.map((value) => `${JSON.stringify(value)}\n`).join("");
  await appendFile(path, text, { mode: FILE_MODE });
}
