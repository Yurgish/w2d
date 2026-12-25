import { ProviderId } from "@w2d/llm-openai-compatible";
import { Command, Option } from "commander";
import type { CommandDeps } from "#commands/commands.types.ts";
import { formatConfigResult } from "#present/config/format-config-result.ts";

export function modelCommand({
  configureModel,
  show,
}: Pick<CommandDeps, "configureModel" | "show">): Command {
  return new Command("model")
    .description("Choose the AI and the model that write your notes")
    .argument("[model]", "a model of the provider, e.g. gemini-2.5-flash; nothing is checked")
    .addOption(
      new Option("--provider <id>", "the provider; without it, the one in use").choices(
        ProviderId.options,
      ),
    )
    .action(async (model: string | undefined, { provider }: { provider?: ProviderId }) => {
      const outcome = await configureModel({ model, provider });
      show(formatConfigResult(outcome));
    });
}
