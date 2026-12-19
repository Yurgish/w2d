import { ProviderId } from "@w2d/llm-openai-compatible";
import { Command, Option } from "commander";
import type { CommandDeps } from "#commands/commands.types.ts";
import { formatAddResult } from "#present/add-result/format-add-result.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import type { ProviderOverrides } from "./add-word.types.ts";

interface Flags extends ProviderOverrides {
  readonly context?: readonly string[];
}

export function addCommand({
  prepareAdd,
  show,
}: Pick<CommandDeps, "prepareAdd" | "show">): Command {
  return new Command("add")
    .description("Analyze one word or phrase and add it to Anki")
    .argument("<text...>", "word, phrase, or sentence")
    .option(
      "-c, --context <sentence...>",
      "sentence the word was taken from; put it after the word",
    )
    .addOption(
      new Option("-p, --provider <name>", "AI provider for this word")
        .choices(ProviderId.options)
        .env("W2D_PROVIDER"),
    )
    .addOption(new Option("-m, --model <name>", "AI model for this word").env("W2D_MODEL"))
    .action(async (words: string[], { context, ...overrides }: Flags) => {
      const prepared = await prepareAdd(overrides);
      if (!prepared.ok) {
        show(describeFailure(describeCliError(prepared.error)));
        return;
      }
      const { add, isLogged } = prepared.value;
      const input = { text: words.join(" "), ...(context && { context: context.join(" ") }) };
      show(formatAddResult(await add(input), isLogged));
    });
}
