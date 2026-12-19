import type { Attempt } from "./attempt.schema.ts";

export interface AttemptLog {
  add(attempt: Attempt): Promise<void>;
}

type Events = Pick<
  Attempt,
  "ai" | "questions" | "lookups" | "downloads" | "duplicates" | "replaced"
>;

/** What has happened to a word so far. */
export type AttemptEvents = { readonly [Name in keyof Events]: Events[Name][number][] };
