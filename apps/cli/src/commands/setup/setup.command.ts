import { Command } from "commander";
import { loadConfig } from "#adapters/config-file/load-config.ts";
import type { CommandDeps } from "#commands/commands.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";

export function setupCommand({
  configPath,
  setup,
  show,
}: Pick<CommandDeps, "configPath" | "setup" | "show">): Command {
  return new Command("setup")
    .description("Choose your languages, the AI, its model and API key, and the Anki deck")
    .action(async () => {
      const current = await loadConfig(configPath);
      const saved = current.ok ? await setup(current.value) : current;
      if (!saved.ok) {
        show(describeFailure(describeCliError(saved.error)));
        return;
      }
      const text = `Settings saved in ${configPath}`;
      show({ messages: [{ kind: "info", text }], failed: false });
    });
}
