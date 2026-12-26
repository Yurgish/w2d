import type { Result } from "@w2d/core";
import type { Copied } from "#adapters/clipboard/clipboard.types.ts";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CommandOutput } from "#present/command-output.types.ts";
import type { ConfigOutcome } from "#present/config/config-outcome.types.ts";
import type { MigrationOutcome } from "#present/migrate/migration.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AddOverrides, PreparedAdd } from "./add/add-word.types.ts";
import type { AudioRequest } from "./config/audio/audio-request.types.ts";
import type { CardsRequest } from "./config/cards/cards-request.types.ts";
import type { DeckRequest } from "./config/deck/deck-request.types.ts";
import type { ModelRequest } from "./config/model/model-request.types.ts";
import type { PiperRequest } from "./config/piper/piper-request.types.ts";
import type { MigrateRequest } from "./migrate/migrate.types.ts";

/** What the commands need from the outside; `index.ts` puts it together. */
export interface CommandDeps {
  readonly configPath: string;
  readonly configureAudio: (request: AudioRequest) => Promise<Result<ConfigOutcome, CliError>>;
  readonly configureCards: (request: CardsRequest) => Promise<Result<ConfigOutcome, CliError>>;
  readonly configureDeck: (request: DeckRequest) => Promise<Result<ConfigOutcome, CliError>>;
  readonly configureModel: (request: ModelRequest) => Promise<Result<ConfigOutcome, CliError>>;
  readonly configurePiper: (request: PiperRequest) => Promise<Result<ConfigOutcome, CliError>>;
  readonly logPath: string;
  readonly migrate: (request: MigrateRequest) => Promise<Result<MigrationOutcome, CliError>>;
  /** In the program the system chooses for the file. */
  readonly openFile: (path: string) => void;
  /** Reads the settings, and asks for them on the first run. */
  readonly prepareAdd: (overrides: AddOverrides) => Promise<Result<PreparedAdd, CliError>>;
  readonly readClipboard: () => Promise<Result<Copied, CliError>>;
  readonly readImageFile: (path: string) => Promise<Result<Uint8Array, CliError>>;
  /** The text of the picture, in the language the user learns. */
  readonly readImageText: (image: Uint8Array) => Promise<Result<string, CliError>>;
  /** `-` reads the input of the program. */
  readonly readText: (path: string) => Promise<Result<string, CliError>>;
  /** Asks the questions; `current` gives the suggested answers. */
  readonly setup: (current: Config | undefined) => Promise<Result<Config, CliError>>;
  readonly show: (output: CommandOutput) => void;
  readonly terminal: Terminal;
}
