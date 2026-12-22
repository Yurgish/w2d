import type { Config } from "#adapters/config-file/config.schema.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";

export interface AnkiSetupDeps {
  readonly terminal: Terminal;
  /** `undefined` if Anki answers. */
  readonly findAnkiProblem: (anki: Config["anki"]) => Promise<Diagnosis | undefined>;
  /** `undefined` if Anki does not answer. */
  readonly listDecks: (anki: Config["anki"]) => Promise<readonly string[] | undefined>;
  readonly openPage: (url: string) => void;
}
