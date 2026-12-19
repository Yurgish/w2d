import { readFile } from "node:fs/promises";

/** Returns nothing if there is no file yet. */
export async function readLines(path: string): Promise<string[]> {
  try {
    const text = await readFile(path, "utf8");
    return text.split(/\r?\n/u).filter((line) => line.trim() !== "");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}
