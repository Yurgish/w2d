import type { Analysis, AnalyzeError } from "@w2d/core";
import type { EvalCase } from "../cases/eval-set.schema.ts";

export interface CaseResult {
  readonly input: EvalCase["input"];
  readonly problems: readonly string[];
  readonly calls: number;
  readonly ms: number;
  readonly answer: Analysis | AnalyzeError;
}
