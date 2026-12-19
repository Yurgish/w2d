import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { listModels } from "@w2d/llm-openai-compatible";
import { createKeyringStore } from "@w2d/platform-node";
import { findAnkiProblem } from "../anki/find-anki-problem.ts";
import { configPath } from "../config/config-path.ts";
import { loadConfig } from "../config/load-config.ts";
import { runSetup } from "../setup/run-setup.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import { openPage } from "../terminal/open-page.ts";
import type { Terminal } from "../terminal/terminal.types.ts";

/** Returns where the settings were saved. */
export async function startSetup(terminal: Terminal): Promise<Result<string, CliError>> {
  const { env, platform } = process;
  const path = configPath(env, platform);
  const current = await loadConfig(path);
  if (!current.ok) {
    return current;
  }
  const saved = await runSetup(path, current.value, {
    terminal,
    secrets: createKeyringStore(),
    env,
    listModels,
    findAnkiProblem,
    openPage,
  });
  return saved.ok ? ok(path) : saved;
}
