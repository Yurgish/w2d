import type { Result } from "@w2d/core";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CommandOutput } from "#present/command-output.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { PiperOutcome } from "#shared/piper-outcome.types.ts";
import type { AddOverrides, PreparedAdd } from "./add/add-word.types.ts";
import type { PiperRequest } from "./config/piper/piper-request.types.ts";

/** What the commands need from the outside; `index.ts` puts it together. */
export interface CommandDeps {
  readonly configPath: string;
  readonly configurePiper: (request: PiperRequest) => Promise<Result<PiperOutcome, CliError>>;
  readonly logPath: string;
  /** In the program the system chooses for the file. */
  readonly openFile: (path: string) => void;
  /** Reads the settings, and asks for them on the first run. */
  readonly prepareAdd: (overrides: AddOverrides) => Promise<Result<PreparedAdd, CliError>>;
  /** `-` reads the input of the program. */
  readonly readText: (path: string) => Promise<Result<string, CliError>>;
  /** Asks the questions; `current` gives the suggested answers. */
  readonly setup: (current: Config | undefined) => Promise<Result<Config, CliError>>;
  readonly show: (output: CommandOutput) => void;
  readonly terminal: Terminal;
}
