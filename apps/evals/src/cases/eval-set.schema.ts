import { Analysis, LookupInput, Profile } from "@w2d/core";
import { z } from "zod";

// Objects are strict, so a typo in a field name is an error and not a check that never runs.

/** What the answer must be. A field that is left out is not checked. */
export const Expectation = z.strictObject({
  status: Analysis.shape.status,
  correctedSpelling: z.string().optional(),
  lemma: z.string().optional(),
  entryType: Analysis.shape.entryType.optional(),
  gender: Analysis.shape.gender.optional(),
  article: Analysis.shape.article.optional(),
  /** Parts of acceptable translations: at least one must occur, so endings do not matter. */
  translation: z.array(z.string().min(1)).min(1).optional(),
});
export type Expectation = z.infer<typeof Expectation>;

export const EvalCase = z.strictObject({
  /** Why the case is here; for people only. */
  note: z.string().optional(),
  input: z.strictObject(LookupInput.shape),
  expect: Expectation,
});
export type EvalCase = z.infer<typeof EvalCase>;

/** One file from `cases/`: words of one language pair. */
export const EvalSet = z.strictObject({
  profile: z.strictObject(Profile.shape),
  /** Checked for every card; a case can override it. */
  expectAlways: Expectation.omit({ status: true, correctedSpelling: true }).default({}),
  cases: z.array(EvalCase).min(1),
});
export type EvalSet = z.infer<typeof EvalSet>;
