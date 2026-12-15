import { readFile } from "node:fs/promises";
import { z } from "zod";
import { EvalSet } from "./eval-set.schema.ts";

export async function loadEvalSet(path: string): Promise<EvalSet> {
  const text = await readFile(path, "utf8");
  try {
    return EvalSet.parse(JSON.parse(text));
  } catch (error) {
    const problem = error instanceof z.ZodError ? z.prettifyError(error) : String(error);
    throw new Error(`${path} is not a valid set of cases:\n${problem}`, { cause: error });
  }
}
