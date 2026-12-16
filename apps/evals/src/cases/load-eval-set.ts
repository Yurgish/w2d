import { readFile } from "node:fs/promises";
import { z } from "zod";

export async function loadEvalSet<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const text = await readFile(path, "utf8");
  try {
    return schema.parse(JSON.parse(text));
  } catch (error) {
    const problem = error instanceof z.ZodError ? z.prettifyError(error) : String(error);
    throw new Error(`${path} is not a valid set of cases:\n${problem}`, { cause: error });
  }
}
