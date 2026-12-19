import { Command } from "commander";
import type { CommandDeps } from "#commands/commands.types.ts";
import { loadConfig } from "#config/load-config.ts";
import { describeFailure } from "#present/describe-failure.ts";

export function setupCommand({
  configPath,
  setup,
  show,
}: Pick<CommandDeps, "configPath" | "setup" | "show">): Command {
  return new Command("setup")
    .description("Choose your languages, the AI, its model, and its API key")
    .action(async () => {
      const current = await loadConfig(configPath);
      const saved = current.ok ? await setup(current.value) : current;
      if (!saved.ok) {
        show(describeFailure(saved.error.message));
        return;
      }
      const text = `Settings saved in ${configPath}`;
      show({ messages: [{ kind: "info", text }], failed: false });
    });
}
