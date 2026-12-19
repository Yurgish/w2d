import { ProviderId } from "@w2d/llm-openai-compatible";
import { Command, Option } from "commander";
import type { AddWordResult } from "#add/add-word.types.ts";
import { createAdd } from "#composition/create-add.ts";
import type { Environment } from "#composition/environment.types.ts";
import { findAttempts } from "#log/find-attempts.ts";
import { printAttempts, printFailure, printResult } from "#report/print-report.ts";
import { version } from "#shared/version.ts";
import { createTerminal } from "#terminal/create-terminal.ts";
import type { AddFlags } from "./command.types.ts";
import { helpText } from "./help-text.ts";
import { startSetup } from "./start-setup.ts";

export function createProgram(environment: Environment): Command {
  const program = new Command("w2d")
    .description("Turn words into Anki notes with AI")
    .version(version, "-v, --version", "show the version")
    .helpCommand(false)
    .addHelpText("after", helpText);

  program
    .command("add")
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
    .action(async (words: string[], { context, ...overrides }: AddFlags) => {
      const prepared = await createAdd(overrides, environment, createTerminal());
      const input = { text: words.join(" "), ...(context && { context: context.join(" ") }) };
      if (!prepared.ok) {
        printFailure(prepared.error.message);
        process.exitCode = 1;
        return;
      }
      const { add, config } = prepared.value;
      finish(await add(input), config.log.limit > 0);
    });

  program
    .command("setup")
    .description("Choose your languages, the AI, its model, and its API key")
    .action(async () => {
      const terminal = createTerminal();
      const saved = await startSetup(environment, terminal);
      if (saved.ok) {
        terminal.info(`Settings saved in ${saved.value}`);
      } else {
        printFailure(saved.error.message);
        process.exitCode = 1;
      }
    });

  program
    .command("why")
    .description("Explain how a word was added, or why it was not")
    .argument("[text...]", "word or phrase; without it, the last attempt")
    .action(async (words: string[]) => {
      const word = words.length > 0 ? words.join(" ") : undefined;
      const found = await findAttempts(environment.logPath, word);
      if (found.ok) {
        printAttempts(found.value);
      } else {
        printFailure(found.error.message);
        process.exitCode = 1;
      }
    });

  return program;
}

function finish(result: AddWordResult, logged: boolean): void {
  printResult(result, logged);
  if (!result.ok || result.value.some((note) => !note.ok)) {
    process.exitCode = 1;
  }
}
