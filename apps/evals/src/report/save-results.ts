import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { CaseResult } from "../run/run-cases.types.ts";
import type { RunInfo } from "./save-results.types.ts";

const FOLDER = fileURLToPath(new URL("../../results/", import.meta.url));

/** Returns the path of the saved file. */
export async function saveResults(info: RunInfo, results: readonly CaseResult[]): Promise<string> {
  const time = new Date().toISOString().slice(0, 19);
  const name = `${time}_${info.model}_${info.prompt}`.replace(/[^\w.-]/g, "-");
  const path = `${FOLDER}${name}.json`;
  await mkdir(FOLDER, { recursive: true });
  await writeFile(path, JSON.stringify({ ...info, results }, null, 2));
  return path;
}
