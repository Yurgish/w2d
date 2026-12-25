import { readFile } from "node:fs/promises";

/** Empty if the user has no styles. */
export async function readCardStyles(path: string): Promise<string> {
  try {
    // Some Windows editors put a byte order mark at the start.
    return (await readFile(path, "utf8")).replace(/^\uFEFF/u, "");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return "";
    }
    throw error;
  }
}
