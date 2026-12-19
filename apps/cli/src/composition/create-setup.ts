import type { Result } from "@w2d/core";
import { listModels } from "@w2d/llm-openai-compatible";
import { createKeyringStore } from "@w2d/platform-node";
import { runSetup } from "#commands/setup/run-setup.ts";
import type { Config } from "#config/config.schema.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { openPage } from "#terminal/open-page.ts";
import type { Terminal } from "#terminal/terminal.types.ts";
import type { Environment } from "./environment.types.ts";
import { findAnkiProblem } from "./find-anki-problem.ts";

/** The result asks the questions; `current` gives the suggested answers. */
export function createSetup(
  environment: Environment,
  terminal: Terminal,
): (current: Config | undefined) => Promise<Result<Config, CliError>> {
  const { env, platform, configPath } = environment;
  return (current) =>
    runSetup(configPath, current, {
      terminal,
      secrets: createKeyringStore(),
      env,
      listModels,
      findAnkiProblem: (anki) => findAnkiProblem(anki, environment),
      openPage: (url) => openPage(url, platform),
    });
}
