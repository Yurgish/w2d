export interface LineFile {
  /** What the file had when it was opened, oldest first. */
  readonly lines: readonly string[];
  append(line: string): Promise<void>;
}

export interface LineFileOptions {
  /** The file is shortened when it has over twice as many lines; with 0 it is not used at all. */
  readonly limit: number;
  readonly shorten: (lines: readonly string[]) => readonly string[];
  /** Called once: after it the file is not used any more. */
  readonly onFail: (reason: string) => void;
}
