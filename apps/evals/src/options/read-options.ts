import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Options } from "./read-options.types.ts";

const DEFAULT_CASES = {
  answers: fileURLToPath(new URL("../../cases/en-uk.json", import.meta.url)),
  pronunciation: fileURLToPath(new URL("../../cases/pronunciation/en.json", import.meta.url)),
  heteronyms: fileURLToPath(new URL("../../cases/heteronyms/en.json", import.meta.url)),
};

export function readOptions(): Options {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      provider: { type: "string", default: "gemini" },
      model: { type: "string" },
      cases: { type: "string" },
      only: { type: "string", default: "" },
    },
  });
  const [suite = "answers", ...others] = positionals;
  if (
    (suite !== "answers" && suite !== "pronunciation" && suite !== "heteronyms") ||
    others.length > 0
  ) {
    throw new Error(
      `Unknown "${positionals.join(" ")}", use: pnpm evals [pronunciation|heteronyms]`,
    );
  }
  // pnpm runs the script from this package; INIT_CWD is where the user called it.
  const folder = process.env.INIT_CWD ?? process.cwd();
  return {
    suite,
    provider: values.provider,
    model: values.model,
    cases: values.cases === undefined ? DEFAULT_CASES[suite] : resolve(folder, values.cases),
    only: values.only,
  };
}
