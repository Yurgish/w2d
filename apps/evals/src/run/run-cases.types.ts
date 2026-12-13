import type { Analysis, AnalyzeError } from "@w2d/core";
import type { EvalCase } from "../cases/eval-set.schema.ts";

export interface CaseResult {
  readonly input: EvalCase["input"];
  readonly problems: readonly string[];
  /** Calls to the provider: 2 means the first answer was invalid. */
  readonly calls: number;
  readonly ms: number;
  readonly answer: Analysis | AnalyzeError;
}
