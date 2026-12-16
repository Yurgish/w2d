export interface Options {
  /** What to check: answers of the AI, or pronunciations from dictionaries. */
  readonly suite: "answers" | "pronunciation";
  readonly provider: string;
  readonly model: string | undefined;
  readonly cases: string;
  readonly only: string;
}
