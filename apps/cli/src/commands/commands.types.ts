import type { LookupInput, Result } from "@w2d/core";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { CommandOutput } from "#present/command-output.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AddOverrides, PreparedAdd } from "./add/add-word.types.ts";

/** What the commands need from the outside; `index.ts` puts it together. */
export interface CommandDeps {
  readonly configPath: string;
  readonly logPath: string;
  /** In the program the system chooses for the file. */
  readonly openFile: (path: string) => void;
  /** Reads the settings, and asks for them on the first run. */
  readonly prepareAdd: (overrides: AddOverrides) => Promise<Result<PreparedAdd, CliError>>;
  /** `-` reads the input of the program. */
  readonly readList: (path: string) => Promise<Result<readonly LookupInput[], CliError>>;
  /** Asks the questions; `current` gives the suggested answers. */
  readonly setup: (current: Config | undefined) => Promise<Result<Config, CliError>>;
  readonly show: (output: CommandOutput) => void;
}
