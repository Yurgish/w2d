export interface Options {
  /** What to check: answers of the AI, pronunciations from dictionaries, or both together. */
  readonly suite: "answers" | "pronunciation" | "heteronyms";
  readonly provider: string;
  readonly model: string | undefined;
  readonly cases: string;
  readonly only: string;
}
