import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Options } from "./read-options.types.ts";

const DEFAULT_CASES = fileURLToPath(new URL("../../cases/en-uk.json", import.meta.url));

export function readOptions(): Options {
  const { values } = parseArgs({
    options: {
      provider: { type: "string", default: "gemini" },
      model: { type: "string" },
      cases: { type: "string" },
      only: { type: "string", default: "" },
    },
  });
  // pnpm runs the script from this package; INIT_CWD is where the user called it.
  const folder = process.env.INIT_CWD ?? process.cwd();
  return {
    provider: values.provider,
    model: values.model,
    cases: values.cases === undefined ? DEFAULT_CASES : resolve(folder, values.cases),
    only: values.only,
  };
}
