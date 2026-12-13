export interface Options {
  readonly provider: string;
  readonly model: string | undefined;
  /** File with the words to check. */
  readonly cases: string;
  /** Runs only the cases whose text contains this. */
  readonly only: string;
}
