/**
 * `known`: fails, and the case says why.
 * `FIXED`: does not fail any more, so `knownProblem` can be removed from the case.
 */
export type Verdict = "ok" | "FAIL" | "known" | "FIXED";
