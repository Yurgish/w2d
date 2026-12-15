export interface History {
  /** Oldest first, without repeats. */
  entries(): readonly string[];
  add(line: string): Promise<void>;
}
