import { Analysis, LookupInput, PartOfSpeech, Profile, Register } from "@w2d/core";
import { z } from "zod";

// Objects are strict, so a typo in a field name is an error and not a check that never runs.

export const Expectation = z.strictObject({
  status: Analysis.shape.status,
  correctedSpelling: z.string().optional(),
  /** Without a region: the AI may add one. */
  detectedLanguage: z.string().optional(),
  lemma: z.string().optional(),
  entryType: Analysis.shape.entryType.optional(),
  gender: Analysis.shape.gender.optional(),
  article: Analysis.shape.article.optional(),
  /** Of the only sense, so use it with a context. */
  fixedPreposition: z.string().nullable().optional(),
  /** Every one of them must have a sense. */
  partsOfSpeech: z.array(PartOfSpeech).min(1).optional(),
  /** The first sense must have one of them. */
  register: z.array(Register).min(1).optional(),
  /** Parts of acceptable translations: at least one must occur, so endings do not matter. */
  translation: z.array(z.string().min(1)).min(1).optional(),
});
export type Expectation = z.infer<typeof Expectation>;

export const EvalCase = z.strictObject({
  note: z.string().optional(),
  input: z.strictObject(LookupInput.shape),
  expect: Expectation,
});
export type EvalCase = z.infer<typeof EvalCase>;

export const EvalSet = z.strictObject({
  profile: z.strictObject(Profile.shape),
  expectAlways: Expectation.omit({ status: true, correctedSpelling: true }).default({}),
  cases: z.array(EvalCase).min(1),
});
export type EvalSet = z.infer<typeof EvalSet>;
